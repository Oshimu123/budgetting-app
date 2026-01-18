import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// process-receipt Edge Function
// Handles OCR processing of receipt images using Google Cloud Vision and OpenAI

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const googleVisionApiKey = Deno.env.get("GOOGLE_VISION_API_KEY")!;
const openaiApiKey = Deno.env.get("OPENAI_API_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// CORS headers for browser requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// --- Regex Parsing Utilities ---

interface ParsedReceiptData {
  date: string | null;
  amount: number | null;
  merchant_candidate: string | null;
  raw_text: string;
}

/**
 * Extract date from receipt text using European formats
 * Supports: dd-mm-yyyy, dd/mm/yyyy, dd.mm.yyyy, dd-mm-yy
 */
function extractDate(text: string): string | null {
  const patterns = [
    // Full year patterns
    /(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/,
    // Short year patterns
    /(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const day = match[1].padStart(2, '0');
      const month = match[2].padStart(2, '0');
      let year = match[3];
      
      // Convert 2-digit year to 4-digit
      if (year.length === 2) {
        year = parseInt(year) > 50 ? `19${year}` : `20${year}`;
      }
      
      // Validate date parts
      const monthNum = parseInt(month);
      const dayNum = parseInt(day);
      if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
        return `${year}-${month}-${day}`;
      }
    }
  }
  
  return null;
}

/**
 * Extract total amount from receipt text
 * Handles € symbol, comma decimals, and looks for total keywords
 */
function extractAmount(text: string): number | null {
  const lines = text.split('\n');
  const totalKeywords = ['totaal', 'total', 'te betalen', 'bedrag', 'som', 'subtotaal', 'amount'];
  
  // First, try to find amount near total keywords
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    if (totalKeywords.some(keyword => lowerLine.includes(keyword))) {
      // Look for amount pattern: €12,34 or 12.34 or 12,34
      const amountMatch = line.match(/€?\s*(\d+)[,.](\d{2})\b/);
      if (amountMatch) {
        const amount = parseFloat(`${amountMatch[1]}.${amountMatch[2]}`);
        if (amount > 0 && amount < 10000) {
          return amount;
        }
      }
    }
  }
  
  // Fallback: find the largest reasonable amount (likely the total)
  const allAmounts: number[] = [];
  const amountPattern = /€?\s*(\d+)[,.](\d{2})\b/g;
  let match;
  
  while ((match = amountPattern.exec(text)) !== null) {
    const amount = parseFloat(`${match[1]}.${match[2]}`);
    if (amount > 0 && amount < 10000) {
      allAmounts.push(amount);
    }
  }
  
  if (allAmounts.length > 0) {
    // Return the largest amount as it's likely the total
    return Math.max(...allAmounts);
  }
  
  return null;
}

/**
 * Extract merchant name from receipt text
 * Heuristic: usually the first line or first capitalized text
 */
function extractMerchant(text: string): string | null {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  // Skip common header patterns
  const skipPatterns = [
    /^\d+$/, // Just numbers
    /^[\s-=]+$/, // Separators
    /kassabon|receipt|bon/i, // Receipt identifiers
    /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/, // Dates
  ];
  
  for (const line of lines.slice(0, 5)) { // Check first 5 lines
    const trimmed = line.trim();
    
    // Skip if matches any skip pattern
    if (skipPatterns.some(pattern => pattern.test(trimmed))) {
      continue;
    }
    
    // Return first meaningful line (likely merchant name)
    if (trimmed.length >= 3 && trimmed.length <= 50) {
      return trimmed;
    }
  }
  
  return null;
}

/**
 * Parse receipt text and extract transaction data
 */
function parseReceiptText(rawText: string): ParsedReceiptData {
  return {
    date: extractDate(rawText),
    amount: extractAmount(rawText),
    merchant_candidate: extractMerchant(rawText),
    raw_text: rawText,
  };
}

// --- Google Cloud Vision API ---

async function performOCR(imageBase64: string): Promise<string> {
  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${googleVisionApiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            image: { content: imageBase64 },
            features: [{ type: "TEXT_DETECTION", maxResults: 1 }],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Vision API error:", errorText);
    throw new Error(`Vision API failed: ${response.status}`);
  }

  const data = await response.json();
  const textAnnotations = data.responses?.[0]?.textAnnotations;
  
  if (!textAnnotations || textAnnotations.length === 0) {
    throw new Error("No text detected in image");
  }

  // First annotation contains the full detected text
  return textAnnotations[0].description || "";
}

// --- OpenAI Categorization ---

interface OpenAIResponse {
  merchant: string;
  category_id: string | null;
  confidence: number;
}

async function categorizeWithAI(
  merchantCandidate: string | null,
  rawText: string,
  categories: Array<{ id: string; name: string }>
): Promise<OpenAIResponse> {
  const systemPrompt = `You are a financial receipt analyzer. Given the raw OCR text from a receipt and a list of expense categories, identify:
1. The merchant name (cleaned and formatted properly)
2. The most appropriate category ID from the provided list

Respond ONLY with valid JSON in this exact format:
{
  "merchant": "Cleaned Merchant Name",
  "category_id": "uuid-from-list-or-null",
  "confidence": 0.0-1.0
}

If uncertain about category, set category_id to null. Confidence should reflect how sure you are about both the merchant name and category.`;

  const userMessage = `Merchant candidate from receipt: ${merchantCandidate || "Unknown"}

Available categories:
${JSON.stringify(categories, null, 2)}

Raw receipt text:
${rawText.substring(0, 2000)}`; // Limit text to avoid token limits

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${openaiApiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.3,
      max_tokens: 200,
    }),
  });

  if (!response.ok) {
    console.error("OpenAI API error:", await response.text());
    // Return fallback response
    return {
      merchant: merchantCandidate || "Unknown",
      category_id: null,
      confidence: 0.3,
    };
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  try {
    // Extract JSON from response (in case there's extra text)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.error("Failed to parse OpenAI response:", e);
  }

  return {
    merchant: merchantCandidate || "Unknown",
    category_id: null,
    confidence: 0.3,
  };
}

// --- Main Handler ---

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user from JWT
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { path } = await req.json();
    if (!path) {
      return new Response(
        JSON.stringify({ error: "Missing image path" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Download image from storage
    const { data: imageData, error: downloadError } = await supabase.storage
      .from("receipts-temp")
      .download(path);

    if (downloadError || !imageData) {
      console.error("Download error:", downloadError);
      return new Response(
        JSON.stringify({ error: "Failed to download image" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Convert to base64 for Vision API
    const arrayBuffer = await imageData.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

    // Perform OCR
    console.log("Performing OCR...");
    const rawText = await performOCR(base64);
    console.log("OCR completed, text length:", rawText.length);

    // Parse receipt with regex
    const parsed = parseReceiptText(rawText);
    console.log("Parsed data:", { date: parsed.date, amount: parsed.amount, merchant: parsed.merchant_candidate });

    // Fetch user's categories for AI categorization
    const { data: categories } = await supabase
      .from("categories")
      .select("id, name")
      .or(`user_id.eq.${user.id},is_system.eq.true`);

    // Enrich with AI
    const aiResult = await categorizeWithAI(
      parsed.merchant_candidate,
      rawText,
      categories || []
    );

    // Build response
    const result = {
      merchant: aiResult.merchant,
      date: parsed.date,
      amount: parsed.amount,
      category_suggestion: aiResult.category_id,
      raw_text: rawText,
      confidence: aiResult.confidence,
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Process receipt error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process receipt", details: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
