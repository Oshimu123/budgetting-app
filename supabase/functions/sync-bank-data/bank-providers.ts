
export interface IBankProvider {
  generateAuthUrl(): Promise<string>;
  exchangeToken(publicToken: string): Promise<{ accessToken: string; itemId: string }>;
  fetchAccounts(accessToken: string): Promise<any[]>;
  fetchTransactions(accessToken: string, startDate: string, endDate: string): Promise<any[]>;
}

export class PlaidAdapter implements IBankProvider {
  private clientId: string;
  private secret: string;
  private env: string;

  constructor() {
    this.clientId = Deno.env.get("PLAID_CLIENT_ID") || "";
    this.secret = Deno.env.get("PLAID_SECRET") || "";
    this.env = Deno.env.get("PLAID_ENV") || "sandbox";
  }

  async generateAuthUrl(): Promise<string> {
    // In Plaid, this is usually done on client side via Link, but for some flows we might need a link token.
    // Implementing createLinkToken logic here.
    const response = await fetch(`https://${this.env}.plaid.com/link/token/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.clientId,
        secret: this.secret,
        client_name: "Budgeting App",
        products: ["transactions"],
        country_codes: ["US"],
        language: "en",
        user: { client_user_id: "unique_user_id" }, 
      }),
    });
    const data = await response.json();
    return data.link_token;
  }

  async exchangeToken(publicToken: string): Promise<{ accessToken: string; itemId: string }> {
    const response = await fetch(`https://${this.env}.plaid.com/item/public_token/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.clientId,
        secret: this.secret,
        public_token: publicToken,
      }),
    });
    const data = await response.json();
    return { accessToken: data.access_token, itemId: data.item_id };
  }

  async fetchAccounts(accessToken: string): Promise<any[]> {
    const response = await fetch(`https://${this.env}.plaid.com/accounts/get`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.clientId,
        secret: this.secret,
        access_token: accessToken,
      }),
    });
    const data = await response.json();
    return data.accounts;
  }

  async fetchTransactions(accessToken: string, startDate: string, endDate: string): Promise<any[]> {
    const response = await fetch(`https://${this.env}.plaid.com/transactions/get`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.clientId,
        secret: this.secret,
        access_token: accessToken,
        start_date: startDate,
        end_date: endDate,
        options: {
           include_personal_finance_category: true
        }
      }),
    });
    const data = await response.json();
    return data.transactions;
  }
}

export class TrueLayerAdapter implements IBankProvider {
  // simplified implementation for TrueLayer
  private clientId: string;
  private clientSecret: string;

  constructor() {
      this.clientId = Deno.env.get("TRUELAYER_CLIENT_ID") || "";
      this.clientSecret = Deno.env.get("TRUELAYER_CLIENT_SECRET") || "";
  }

  async generateAuthUrl(): Promise<string> {
      // Return auth link with scopes: info accounts balance transactions
      const scope = "info accounts balance transactions";
      return `https://auth.truelayer.com/?response_type=code&client_id=${this.clientId}&scope=${scope}&redirect_uri=${encodeURIComponent("https://your-app.com/callback")}&providers=uk-ob-all%20uk-oauth-all`;
  }

  async exchangeToken(code: string): Promise<{ accessToken: string; itemId: string }> {
       const response = await fetch("https://auth.truelayer.com/connect/token", {
            method: "POST",
             headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                grant_type: "authorization_code",
                client_id: this.clientId,
                client_secret: this.clientSecret,
                redirect_uri: "https://your-app.com/callback",
                code: code
            })
       });
       const data = await response.json();
       // TrueLayer doesn't use "item_id" like plaid, but we return a placeholder or unique id derived
       return { accessToken: data.access_token, itemId: "tl_" + Date.now() };
  }

  async fetchAccounts(accessToken: string): Promise<any[]> {
       const response = await fetch("https://api.truelayer.com/data/v1/accounts", {
           headers: { "Authorization": `Bearer ${accessToken}` }
       });
       const data = await response.json();
       return data.results;
  }

  async fetchTransactions(accessToken: string, startDate: string, endDate: string): Promise<any[]> {
      const response = await fetch(`https://api.truelayer.com/data/v1/cards/transactions?from=${startDate}&to=${endDate}`, {
          headers: { "Authorization": `Bearer ${accessToken}` }
      });
      const data = await response.json();
      return data.results;
  }
}
