# Product Requirements Document (PRD)
## Personal Budget & Finance Management Platform

---

## Executive Summary

Dit document beschrijft de volledige specificaties en implementatiestrategie voor een geavanceerd persoonlijk financieel managementplatform. Het platform biedt uitgebreide budgettering, automatische transactieverwerking via OCR, AI-gedreven financieel advies, investeringsbeheer, en multi-device synchronisatie met enterprise-grade beveiliging.

---

## 1. Product Vision & Doelstellingen

### 1.1 Vision Statement
Een allesomvattend financieel ecosysteem dat gebruikers volledige controle geeft over hun financiën door middel van intelligente automatisering, real-time inzichten, en proactieve financiële begeleiding.

### 1.2 Primaire Doelstellingen
- Complete financiële transparantie voor gebruikers
- Automatisering van 80% van handmatige data-entry via OCR en API-integraties
- Real-time financieel advies via AI-integratie
- Multi-platform toegankelijkheid (Web, iOS, Windows)
- Bank-level security met biometrische authenticatie
- Gedeelde financiële planning voor partners/gezinnen

---

## 2. Gebruikersrollen & Permissies

### 2.1 Gebruikershiërarchie

#### Primary User (Account Owner)
**Rechten:**
- Volledige toegang tot alle features
- Sub-users toevoegen/verwijderen
- Permissies beheren voor sub-users
- Alle financiële accounts koppelen
- Export van volledige data
- Vault wachtwoord instellen en beheren
- API keys configureren
- Subscription management

**Capabilities:**
- Dashboard customization
- Budget limiet instelling
- Notification preferences
- Data export scheduling
- Bank account linking
- Investment portfolio management

#### Sub-User (Partner/Family Member)
**Rechten (configureerbaar door Primary User):**
- View-only toegang tot gedeelde budgetten
- Transacties toevoegen aan gedeelde categorieën
- Notificaties ontvangen voor gedeelde doelen
- Beperkte toegang tot specifieke accounts (indien toegestaan)
- Geen toegang tot Vault zonder apart wachtwoord
- Geen permissie om sub-users toe te voegen

**Permissie Levels:**
1. **Read-Only**: Alleen dashboard en rapporten bekijken
2. **Contributor**: Transacties toevoegen, geen budget wijzigen
3. **Co-Manager**: Budget aanpassen, geen accounts verwijderen
4. **Full-Access**: Bijna alle rechten behalve account deletion

---

## 3. Technische Architectuur

### 3.1 Technology Stack

#### Frontend
- **Web Application**: React 18+ met TypeScript
- **Mobile (iOS)**: React Native of Swift (native)
- **Desktop (Windows)**: Electron wrapper van web app
- **State Management**: Redux Toolkit + RTK Query
- **UI Framework**: Tailwind CSS + shadcn/ui
- **Charts/Visualizations**: Recharts + D3.js
- **Forms**: React Hook Form + Zod validation

#### Backend
- **API Server**: Node.js met Express/Fastify
- **Database**: PostgreSQL (primary) + Redis (caching)
- **ORM**: Prisma
- **Authentication**: JWT + Refresh Tokens
- **File Storage**: AWS S3 of Cloudflare R2
- **OCR Service**: Google Cloud Vision API of Tesseract.js
- **AI Integration**: Perplexity API + OpenAI (fallback)

#### Infrastructure
- **Hosting**: Vercel (frontend) + Railway/Render (backend)
- **Database Hosting**: Supabase of AWS RDS
- **CDN**: Cloudflare
- **Email Service**: SendGrid of Resend
- **Push Notifications**: Firebase Cloud Messaging
- **Analytics**: Plausible Analytics (privacy-focused)

#### Security
- **Encryption**: AES-256 voor data at rest
- **SSL/TLS**: Voor alle data in transit
- **Biometric Auth**: iOS Face ID/Touch ID, Windows Hello
- **2FA**: TOTP-based (Google Authenticator compatible)
- **Password Hashing**: Argon2id
- **Vault Encryption**: Separate encryption key, zero-knowledge

### 3.2 Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role ENUM('primary', 'sub_user') DEFAULT 'primary',
  parent_user_id UUID REFERENCES users(id),
  permissions JSONB,
  biometric_enabled BOOLEAN DEFAULT false,
  two_fa_enabled BOOLEAN DEFAULT false,
  two_fa_secret VARCHAR(255),
  vault_password_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP
);
```

#### Accounts Table (Bank Accounts, Wallets)
```sql
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  account_type ENUM('checking', 'savings', 'credit_card', 'investment', 'wallet') NOT NULL,
  provider VARCHAR(100), -- Bank naam, Revolut, PayPal, etc.
  account_name VARCHAR(255) NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0.00,
  currency VARCHAR(3) DEFAULT 'EUR',
  is_active BOOLEAN DEFAULT true,
  sync_enabled BOOLEAN DEFAULT false,
  last_synced TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Transactions Table
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  transaction_type ENUM('income', 'expense', 'transfer') NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'EUR',
  category_id UUID REFERENCES categories(id),
  merchant VARCHAR(255),
  description TEXT,
  transaction_date DATE NOT NULL,
  is_recurring BOOLEAN DEFAULT false,
  recurring_frequency ENUM('daily', 'weekly', 'monthly', 'yearly'),
  receipt_url VARCHAR(500),
  is_verified BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Categories Table
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  icon VARCHAR(50),
  color VARCHAR(7),
  parent_category_id UUID REFERENCES categories(id),
  budget_limit DECIMAL(15, 2),
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Budgets Table
```sql
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id),
  amount DECIMAL(15, 2) NOT NULL,
  period ENUM('weekly', 'monthly', 'yearly') DEFAULT 'monthly',
  start_date DATE NOT NULL,
  end_date DATE,
  rollover_enabled BOOLEAN DEFAULT false,
  rollover_amount DECIMAL(15, 2) DEFAULT 0.00,
  alert_threshold DECIMAL(5, 2) DEFAULT 80.00, -- Alert at 80%
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Goals Table (Savings Goals, Sinking Funds)
```sql
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  goal_type ENUM('savings', 'sinking_fund', 'debt_payoff') NOT NULL,
  name VARCHAR(255) NOT NULL,
  target_amount DECIMAL(15, 2) NOT NULL,
  current_amount DECIMAL(15, 2) DEFAULT 0.00,
  target_date DATE,
  linked_account_id UUID REFERENCES accounts(id),
  auto_contribute BOOLEAN DEFAULT false,
  contribution_amount DECIMAL(15, 2),
  contribution_frequency ENUM('weekly', 'monthly'),
  is_achieved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Subscriptions Table
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  service_name VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'EUR',
  billing_frequency ENUM('monthly', 'yearly', 'quarterly') NOT NULL,
  next_billing_date DATE NOT NULL,
  category_id UUID REFERENCES categories(id),
  payment_method_id UUID REFERENCES accounts(id),
  service_url VARCHAR(500),
  login_stored_in_vault BOOLEAN DEFAULT false,
  vault_reference_id UUID,
  is_active BOOLEAN DEFAULT true,
  savings_since_start DECIMAL(15, 2) DEFAULT 0.00,
  start_date DATE NOT NULL,
  cancellation_url VARCHAR(500),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Vault Table (Encrypted Storage)
```sql
CREATE TABLE vault_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  item_type ENUM('subscription_login', 'receipt', 'document') NOT NULL,
  encrypted_data TEXT NOT NULL, -- JSON encrypted
  file_url VARCHAR(500),
  reference_id UUID, -- Links to subscriptions, transactions, etc.
  created_at TIMESTAMP DEFAULT NOW(),
  accessed_at TIMESTAMP
);
```

#### Investments Table
```sql
CREATE TABLE investments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  investment_type ENUM('stock', 'crypto', 'etf', 'mutual_fund', 'bond', 'real_estate') NOT NULL,
  symbol VARCHAR(20),
  name VARCHAR(255) NOT NULL,
  quantity DECIMAL(18, 8),
  purchase_price DECIMAL(15, 2),
  current_price DECIMAL(15, 2),
  purchase_date DATE,
  linked_account_id UUID REFERENCES accounts(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### AI_Conversations Table
```sql
CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message_type ENUM('user', 'assistant') NOT NULL,
  message TEXT NOT NULL,
  context JSONB, -- Financial context for the message
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Notifications Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  notification_type ENUM('budget_alert', 'bill_reminder', 'goal_progress', 'unusual_transaction', 'ai_insight') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  action_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 4. Core Features Specificaties

### 4.1 Dashboard

#### Layout Componenten
1. **Header**
   - User avatar + naam
   - Quick add transaction button
   - Notifications bell icon
   - Search bar (global)
   - Settings icon

2. **Net Worth Widget**
   - Total assets (sum van alle accounts)
   - Total liabilities (credit cards, loans)
   - Net worth calculation
   - Trend graph (30 dagen)
   - Percentage change indicator

3. **Monthly Overview Widget**
   - Income MTD (Month to Date)
   - Expenses MTD
   - Difference
   - Comparison met vorige maand
   - Progress bar naar budget limiet

4. **Accounts Overview**
   - Grid/list van alle accounts
   - Balance per account
   - Account type icon
   - Quick sync button
   - Color-coded status (positive/negative)

5. **Recent Transactions**
   - Laatste 10 transactions
   - Quick filter (All/Income/Expenses)
   - Date, merchant, amount, category
   - Click to edit

6. **Budget Progress**
   - Top 5 categorieën
   - Progress bars per categorie
   - Spent/Budget/Remaining
   - Color indicators (green/yellow/red)

7. **Goals Progress**
   - Active goals cards
   - Progress percentage
   - Days remaining
   - Contribute button

8. **Upcoming Bills**
   - Next 7 dagen subscriptions/bills
   - Amount en payment method
   - Mark as paid option

9. **AI Insights Widget**
   - Last insight from AI
   - Quick question input
   - View full conversation link

#### Customization Options
- Drag-and-drop widgets
- Show/hide widgets
- Widget size adjustment
- Color theme (light/dark/auto)
- Dashboard layout presets (Simple/Advanced/Investor)

### 4.2 Accounts Management

#### Account Types Supported
1. **Checking Account (Zichtrekening)**
2. **Savings Account (Spaarrekening)**
3. **Credit Card**
4. **Investment Account**
5. **E-Wallets**: PayPal, Revolut, Wise, etc.
6. **Gift Cards**: Apple ID, Paysafecard, etc.
7. **Cash**
8. **Loan Accounts** (negative balance)

#### Account Setup Flow
1. Click "Add Account"
2. Select account type
3. Choose provider (dropdown met 100+ banken/services)
4. Enter account details:
   - Account naam (custom)
   - Starting balance
   - Currency
   - Account number (optional, encrypted)
5. Enable/disable automatic sync
6. Set balance update frequency
7. Choose icon en color

#### Bank API Integration (Optioneel)
- **Open Banking API** support voor EU banken (PSD2)
- **Plaid** voor Amerikaanse banken
- **TrueLayer** alternatief
- OAuth flow voor veilige connectie
- Read-only toegang
- Automatic transaction import
- Daily balance synchronization

**Implementation:**
- User authorizes bank connection
- Backend stores encrypted API tokens
- Scheduled job (cron) fetches transactions elke 6 uur
- Duplicate detection algorithm
- Auto-categorization based op merchant
- User review imported transactions

#### Manual Balance Update
- Quick update via dashboard
- Input nieuw balance
- System berekent difference als transaction
- Option om transaction te skippen (correction)

### 4.3 Transacties Management

#### Transaction Entry Methods

**1. Manual Entry**
- Quick add button (accessible overal)
- Form fields:
  - Date (datepicker, default: today)
  - Type (Income/Expense/Transfer)
  - Amount (numeric, currency selector)
  - Category (dropdown met search)
  - Account (from user's accounts)
  - Merchant/Description
  - Tags (multi-select)
  - Receipt (file upload)
  - Notes (optional)
  - Recurring? (checkbox)
    - If yes: frequency selector
    - End date of recurrence

**2. Receipt Scanning (OCR)**

**Implementation Stappen:**
1. User uploads foto via mobile/web
2. Frontend compresses image
3. Upload naar cloud storage (S3/R2)
4. Trigger OCR service (Google Cloud Vision API)
5. Extract text from image
6. Backend processing:
   ```javascript
   // Pseudo-code OCR Processing
   const extractTransactionData = (ocrText) => {
     // Regex patterns voor common formats
     const datePattern = /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/
     const amountPattern = /€?\s?(\d+[.,]\d{2})/
     const totalPattern = /(totaal|total|subtotal).*?(\d+[.,]\d{2})/i
     
     // Extract merchant name (usually top of receipt)
     const merchant = extractMerchantName(ocrText)
     
     // Extract date
     const date = ocrText.match(datePattern)?.[0]
     
     // Extract total amount
     const totalMatch = ocrText.match(totalPattern)
     const amount = totalMatch ? totalMatch[2] : null
     
     return {
       merchant,
       date: parseDate(date),
       amount: parseFloat(amount.replace(',', '.')),
       rawText: ocrText
     }
   }
   ```
7. AI-enhanced categorization:
   - Send merchant naam naar Perplexity/OpenAI
   - Request category suggestion
   - Return confidence score
8. Present pre-filled form naar user
9. User reviews en confirms/edits
10. Save transaction
11. Link receipt image to transaction
12. Store in Vault if enabled

**OCR Accuracy Improvements:**
- Image preprocessing (contrast, rotation correction)
- Multiple OCR providers fallback
- User feedback loop voor machine learning
- Common merchant database (McDonald's → Fast Food)

**3. Bank API Import**
- Automatic, zoals beschreven in 4.2
- Batch import with review screen
- Duplicate detection via:
  - Same date + amount + merchant
  - Fuzzy matching (85% similarity)
  - User confirmation voor duplicates

**4. CSV Import**
- Upload bank export (CSV/OFX/QIF)
- Column mapping interface
- Data validation
- Preview before import
- Duplicate detection

#### Transaction Categorization

**Default Categories (System):**
- **Income**: Salary, Freelance, Gifts, Investments, Other
- **Expenses**: 
  - Housing: Rent, Utilities, Maintenance
  - Transportation: Fuel, Public Transport, Car Payment
  - Food: Groceries, Restaurants, Takeout
  - Shopping: Clothing, Electronics, Home
  - Entertainment: Movies, Subscriptions, Hobbies
  - Healthcare: Insurance, Doctor, Pharmacy
  - Personal: Haircut, Gym, Beauty
  - Education: Tuition, Books, Courses
  - Travel: Flights, Hotels, Activities
  - Savings & Investments
  - Debt Payments
  - Taxes
  - Other

**Custom Categories:**
- User kan eigen categorieën maken
- Subcategorieën support (max 2 levels)
- Icon picker (500+ icons)
- Color picker
- Budget limiet per categorie

**Auto-Categorization:**
1. Rule-based:
   - Merchant mapping (Albert Heijn → Groceries)
   - Keyword detection (Netflix → Subscriptions)
2. AI-powered:
   - Send transaction description naar AI
   - Get category suggestion
   - Learn from user corrections
3. Historical patterns:
   - Same merchant → same category
   - 95% accuracy after 50 transactions

#### Transaction Search & Filtering
- Full-text search (merchant, description, tags)
- Advanced filters:
  - Date range (preset: This month, Last 3 months, etc.)
  - Amount range
  - Category (multi-select)
  - Account (multi-select)
  - Type (Income/Expense/Transfer)
  - Tags
  - Recurring/One-time
  - Has receipt
- Save filter presets
- Export filtered results

#### Bulk Operations
- Select multiple transactions
- Bulk edit:
  - Change category
  - Add tags
  - Mark as verified
  - Delete
- Confirmation dialog voor safety

### 4.4 Budgeting System

#### Budget Creation
1. Navigate naar Budgets page
2. Click "Create Budget"
3. Select category
4. Set amount
5. Choose period (Weekly/Monthly/Yearly)
6. Enable/disable rollover
   - If rollover enabled:
     - Unused budget adds to next period
     - Max rollover: 50% of original budget
7. Set alert threshold (default: 80%)
8. Notification preferences:
   - Email
   - Push notification
   - In-app only

#### Budget Tracking
- Real-time balance updates
- Progress visualization:
  - Circular progress (percentage)
  - Bar chart (spent vs budget)
  - Line chart (daily spending trend)
- Color indicators:
  - Green: < 70% spent
  - Yellow: 70-90% spent
  - Orange: 90-100% spent
  - Red: > 100% spent (over budget)

#### Budget Calendar View
- Monthly calendar grid
- Each day shows:
  - Total spent
  - Number of transactions
  - Budget remaining for day (daily allocation)
- Click dag voor details
- Drag to select range
- Visual budget pacing (on track/ahead/behind)

#### Budget Insights
AI analyzes spending patterns:
- "You typically overspend on weekends"
- "Your grocery budget is 20% higher than average"
- "Consider reducing dining out by €50/month"
- Historical comparison (vs last month/year)

### 4.5 Goals & Savings

#### Goal Types

**1. Savings Goal (Piggy Bank)**
- Simple savings target
- Name: "Emergency Fund", "Vacation", etc.
- Target amount
- Optional target date
- Manual contributions
- Visual piggy bank filling up

**2. Sinking Fund**
- Voor geplande grote uitgaven
- Automatic contributions
- Example: "Car Insurance" (€1200/year)
  - System berekent: €100/month
  - Auto-transfer from checking to goal
- Multiple sinking funds mogelijk
- Calendar view van upcoming draws

**3. Debt Payoff**
- Loan/credit card payoff tracker
- Starting balance (debt amount)
- Interest rate
- Minimum payment
- Target payoff date
- Payoff strategies:
  - Snowball (smallest first)
  - Avalanche (highest interest first)
- Interest calculator
- Amortization schedule

#### Goal Tracking
- Progress bar (visual)
- Percentage complete
- Amount remaining
- Days/months until target date
- Projected completion (based on current rate)
- Contribution history (chart)

#### Goal Contributions
- Manual: "Add Money" button
  - Select source account
  - Enter amount
  - Creates transaction automatically
- Automatic:
  - Set recurring contribution
  - Frequency (weekly/monthly)
  - Amount
  - Source account
  - Day of contribution
- Round-up feature:
  - Enable for specific accounts
  - Rounds transactions to nearest €1 or €5
  - Difference goes to selected goal
  - Example: €23.47 purchase → Round to €25, €1.53 to goal

#### Goal Milestones
- User sets custom milestones (25%, 50%, 75%)
- Celebration animations on reaching
- Email/push notifications
- Share achievement (optional)

### 4.6 Subscriptions Manager

#### Subscription Entry
**Manual:**
- Service name
- Amount
- Billing frequency (monthly/yearly/quarterly)
- First billing date
- Payment method (linked account)
- Category
- Service URL
- Cancellation URL
- Upload logo/receipt (optional)

**Auto-detect from Transactions:**
- AI detects recurring transactions
- Suggests: "Is this a subscription?"
- User confirms → Creates subscription entry
- Links historical transactions

#### Subscription Tracking
- List view van alle actieve subscriptions
- Sort by:
  - Next billing date
  - Amount (high to low)
  - Name (A-Z)
  - Start date
- Calendar view (billing dates marked)
- Upcoming bills (next 30 dagen):
  - Notification 3 dagen voor billing
  - Payment amount
  - Payment method check (sufficient balance?)

#### Subscription Analytics
- **Total Monthly Cost**: Sum van alle monthly subscriptions
- **Total Yearly Cost**: Projection
- **Savings Calculator**:
  - "If you started 12 months ago, you'd have spent €XXX"
  - Shows savings from cancellations
  - Example: Cancelled Netflix 3 months ago → Saved €45
- **Cost per Day/Hour**: Perspective
  - Spotify €10/month = €0.33/day
- **Unused Subscriptions Alert**:
  - Track login frequency (if vault stores credentials)
  - Alert: "Haven't used Gym membership in 60 days"

#### Subscription Vault Integration
- Store login credentials encrypted
- Link receipt/confirmation email
- Payment method details
- All files encrypted with vault password
- Quick access from subscription card
- Password autofill helper (copy button)

#### Subscription Reminders
- 3 dagen voor billing: "Netflix will charge €12.99 on Jan 20"
- Annual subscriptions: 30 dagen heads-up
- Free trial ending: 3 dagen reminder
- Price increase detection (via email scanning of web search)

### 4.7 Vault (Secure Storage)

#### Vault Setup
1. First-time: User creates vault password
   - Separate from login password
   - Minimum 12 characters
   - Complexity requirements
   - Never stored plain-text
   - Hashed with Argon2id
2. Vault unlocked with:
   - Password
   - Biometric (if enabled)
   - 2FA code (additional layer)

#### Vault Access
- Lock timeout: 5/15/30 minutes of inactivity
- Auto-lock on app close
- Manual lock button
- Biometric quick unlock

#### Vault Contents
- Subscription login credentials
- Receipt images (high resolution)
- Financial documents (PDF, images)
- Bank statements
- Tax documents
- Insurance papers
- ID scans (rijbewijs, paspoort)

#### Vault Organization
- Folder structure:
  - Subscriptions
  - Receipts (by month/year)
  - Documents
  - Identity
  - Custom folders
- Tag system
- Full-text search (encrypted indexing)
- Quick filter (subscription, receipt, document)

#### Vault Security
- **Zero-Knowledge Encryption**:
  - Encryption key derived from vault password
  - Server never has decryption key
  - Encrypted on client before upload
- **Encryption Standard**: AES-256-GCM
- **File Encryption Process**:
  ```javascript
  // Pseudo-code
  const encryptFile = async (file, vaultPassword) => {
    // Derive encryption key from password
    const key = await deriveKey(vaultPassword, salt)
    
    // Encrypt file
    const encryptedData = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: generateIV() },
      key,
      file
    )
    
    // Upload encrypted data
    return uploadToStorage(encryptedData)
  }
  ```
- **Password Recovery**: Impossible zonder password (zero-knowledge)
  - User must remember password
  - Option: Print recovery codes (one-time use)
- **Audit Log**: All vault access logged
  - Timestamp
  - IP address
  - Device
  - Action (open, download, add, delete)

### 4.8 Investment Tracker

#### Investment Entry
- Manual entry:
  - Asset type (stock, crypto, ETF, etc.)
  - Symbol/Ticker (auto-complete)
  - Quantity
  - Purchase price
  - Purchase date
  - Platform (broker name)
  - Notes
- CSV import from broker
- API integration (future):
  - Interactive Brokers
  - Degiro
  - Coinbase voor crypto

#### Investment Tracking
- **Portfolio Overview**:
  - Total investment value
  - Total gain/loss (€ en %)
  - Asset allocation (pie chart)
  - Performance chart (1M, 3M, 1Y, All)
- **Individual Holdings**:
  - Current price (real-time API)
  - Quantity
  - Cost basis
  - Current value
  - Unrealized gain/loss
  - Percentage change
- **Price Updates**:
  - Real-time via API (Alpha Vantage, Yahoo Finance)
  - Auto-refresh elke 15 minuten (market hours)
  - Manual refresh button

#### Investment AI Features (Perplexity Integration)

**Setup:**
1. User enters Perplexity API key in settings
2. Backend validates key
3. Encrypted storage van key

**AI Capabilities:**
- **Research Assistant**:
  - Query: "Tell me about Tesla's latest earnings"
  - Perplexity fetches latest financial news
  - Summarizes key points
  - Provides source links
- **Portfolio Analysis**:
  - "How is my portfolio diversified?"
  - AI analyzes holdings
  - Suggests improvements
  - Risk assessment
- **Market Insights**:
  - "What's happening with tech stocks today?"
  - Real-time news aggregation
  - Sentiment analysis
  - Impact on user's holdings
- **Investment Ideas**:
  - "Suggest low-risk investments"
  - Based on user's profile en risk tolerance
  - Personalized recommendations
  - Educational content

**Implementation:**
```javascript
// Pseudo-code
const queryPerplexity = async (userQuestion, userContext) => {
  const context = {
    holdings: user.investments,
    riskProfile: user.riskTolerance,
    goals: user.investmentGoals
  }
  
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${user.perplexityApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: 'You are a financial advisor assistant. Provide accurate, personalized advice based on user context.'
        },
        {
          role: 'user',
          content: `${userQuestion}\n\nContext: ${JSON.stringify(context)}`
        }
      ]
    })
  })
  
  return response.json()
}
```

#### Investment Reports
- Gain/Loss report (realized en unrealized)
- Tax reporting (capital gains)
- Dividend tracking
- Cost basis calculation (FIFO, LIFO)
- Export naar Excel/PDF

### 4.9 AI Financial Chatbot

#### Chat Interface
- Persistent chat window (slide-in)
- Chat history saved
- Context-aware (remembers conversation)
- Quick actions:
  - "Show my spending this month"
  - "What's my net worth?"
  - "When is my next bill?"
  - "How much can I save this month?"

#### AI Capabilities

**1. Financial Q&A**
- "What did I spend on groceries last month?"
  - Query database
  - Return exact amount + comparison
- "Who is my biggest expense category?"
  - Analyze transactions
  - Return category + amount + percentage
- "Can I afford a €500 purchase?"
  - Check current balances
  - Consider upcoming bills
  - Evaluate budget remaining
  - Provide recommendation

**2. Proactive Insights**
- Weekly summary:
  - "This week you spent €237, 15% less than usual"
- Budget alerts:
  - "You're 90% through your dining budget with 10 days left"
- Unusual transactions:
  - "€450 charge at XYZ - is this correct?"
- Savings opportunities:
  - "You could save €80/month by cooking 2 more meals at home"

**3. Financial Education**
- "Explain compound interest"
- "What is a sinking fund?"
- "How do ETFs work?"
- Perplexity provides educational content
- Simplified explanations
- Relevant to user's situation

**4. Goal Guidance**
- "Help me reach my savings goal faster"
  - Analyzes spending
  - Identifies cut opportunities
  - Suggests contribution increase
- "When will I reach my goal at current rate?"
  - Calculates projection
  - Provides timeline
  - Suggests optimizations

#### AI Privacy & Ethics
- All queries processed with user's financial context
- Data never shared with third parties
- Perplexity API calls include user data (necessary for personalization)
- Clear privacy notice in settings
- Option to disable AI features
- Anonymized analytics only 
)

#### AI Conversation Storage
- Save in ai_conversations table
- Include relevant context (what data was used)
- Export conversation history
- Delete conversation option
- Context window management (last 10 messages for performance)

### 4.10 Calculators Library

#### 1. Currency Exchange Calculator
- Input amount + from currency
- Select to currency
- Real-time exchange rates (API: exchangerate-api.com)
- Shows: Amount, rate, conversion, fee (if applicable)
- Historical rate chart (30 days)
- Favorite currency pairs
- Reverse calculation

#### 2. Income Calculator
- Input:
  - Gross annual salary
  - Country (for tax calculation)
  - Filing status
  - Deductions
- Output:
  - Net annual income
  - Monthly take-home
  - Weekly take-home
  - Effective tax rate
  - Tax breakdown (federal, state, social security)
- Tax estimation for freelancers
  - Quarterly tax calculator
  - Estimated payments

#### 3. Tax Calculator
- Income tax calculator (per land)
- VAT calculator
- Capital gains tax
- Self-employment tax
- Deductions calculator
- Refund estimator

#### 4. Hours Calculator
- Time tracking:
  - Start time
  - End time
  - Break duration
  - Hourly rate
- Output:
  - Total hours worked
  - Gross pay
  - Net pay (after taxes)
- Weekly/monthly aggregation
- Overtime calculation (1.5x, 2x rates)

#### 5. Loan Calculator
- Input:
  - Loan amount
  - Interest rate
  - Loan term
  - Payment frequency
- Output:
  - Monthly payment
  - Total interest paid
  - Total cost
  - Amortization schedule
- Extra payment simulator:
  - "If I pay €100 extra/month, I'll save €X and finish Y months early"

#### 6. Cashflow Calculator
- Input all income sources
- Input all expenses (recurring + variable)
- Output:
  - Monthly cashflow
  - Surplus/deficit
  - 12-month projection
  - Burn rate (if negative)
- Scenario planning:
  - "What if I get a raise?"
  - "What if I cancel this subscription?"

#### 7. Budget Calculator
- Recommended budget allocation:
  - 50/30/20 rule
  - Custom percentages
- Input income → Suggests budget per category
- Compare actual vs recommended

#### 8. Retirement Calculator
- Current age + retirement age
- Current savings
- Monthly contribution
- Expected return
- Output:
  - Retirement savings at target age
  - Required monthly contribution for goal
  - Inflation-adjusted value

#### 9. Debt Payoff Calculator
- Input multiple debts:
  - Balance
  - Interest rate
  - Minimum payment
- Choose strategy (Snowball/Avalanche)
- Output:
  - Payoff order
  - Timeline
  - Total interest saved
  - Monthly payment plan

#### 10. Tip Calculator
- Bill amount
- Tip percentage (preset: 10%, 15%, 20%)
- Number of people
- Output:
  - Tip amount
  - Total with tip
  - Per person split

#### Calculator Integration
- Save calculations for future reference
- Export results (PDF/CSV)
- Use calculator results to create budgets/goals automatically
- Link calculations to transactions
  - Example: Loan calculator → Create loan account + recurring payment

### 4.11 Reports & Analytics

#### Report Types

**1. Monthly Report**
- Income summary
- Expense summary
- Top categories (spending)
- Top merchants
- Budget performance (per category)
- Savings rate
- Net worth change
- Comparison vs previous month
- Trends (up/down indicators)

**2. Yearly Report**
- Annual income vs expenses
- Month-by-month breakdown
- Spending by category (annual totals)
- Savings achieved vs goals
- Net worth progression (chart)
- Tax summary
- Investment performance

**3. Custom Reports**
- Date range selector
- Choose metrics:
  - Income
  - Expenses
  - Specific categories
  - Specific accounts
  - Transactions with specific tags
- Group by: Month/Week/Day/Category
- Visualizations:
  - Bar chart
  - Line chart
  - Pie chart
  - Heatmap

#### Report Generation
- Generate on-demand (button click)
- Scheduled reports (auto-generate monthly/yearly)
- Email delivery option
- Export formats:
  - PDF (formatted, print-ready)
  - Excel (raw data + charts)
  - CSV (raw data only)
  - Google Sheets (direct export)

#### Report Customization
- Choose cover page (personal/business)
- Add logo
- Custom color scheme
- Include/exclude sections
- Add notes/commentary
- Template saving (reuse voor future reports)

#### Visual Analytics

**Charts & Graphs:**
1. **Spending Trends** (Line chart)
   - Daily/Weekly/Monthly spending over time
   - Multiple lines voor categories
   - Annotations voor unusual spikes

2. **Income vs Expenses** (Bar chart)
   - Side-by-side comparison
   - Per month
   - Surplus/deficit highlighted

3. **Category Distribution** (Pie chart)
   - Percentage breakdown
   - Interactive (click to drill down)

4. **Net Worth Over Time** (Area chart)
   - Assets line
   - Liabilities line
   - Net worth area (filled)

5. **Budget Performance** (Horizontal bar chart)
   - Spent vs Budget
   - Color-coded (under/over)
   - Percentage labels

6. **Cashflow Waterfall** (Waterfall chart)
   - Starting balance
   - + Income categories
   - - Expense categories
   - = Ending balance

7. **Spending Heatmap** (Calendar heatmap)
   - Each day colored by spending intensity
   - Helps identify spending patterns (paydays, weekends)

#### Interactive Dashboard
- Drag widgets to customize layout
- Filter by date range (global)
- Export individual charts
- Hover for detailed tooltips
- Click for drill-down details

### 4.12 Multi-Device Sync

#### Cloud Sync Architecture
- Real-time sync via WebSocket (Socket.io)
- Offline-first design (local database)
- Conflict resolution (last-write-wins met timestamp)
- Delta sync (only changes, not full database)

#### Supported Platforms
1. **Web (Desktop)**
   - Chrome, Firefox, Safari, Edge
   - Progressive Web App (PWA)
   - Installable on desktop

2. **iOS App**
   - Native Swift app (optional)
   - React Native app (cross-platform)
   - iPad optimization
   - Apple Watch companion (view balances, quick add)

3. **Windows Desktop**
   - Electron app (wraps web app)
   - Native notifications
   - System tray integration
   - Offline mode

#### Sync Features
- **Instant Sync**: Changes propagate binnen 2 seconden
- **Offline Mode**:
  - All data cached locally (IndexedDB for web, SQLite for mobile)
  - CRUD operations werk offline
  - Queue created voor sync
  - Auto-sync when connection restored
  - Conflict resolution UI (if both devices changed same data)
- **Device Management**:
  - List all logged-in devices
  - Last active timestamp
  - Device name (user-editable)
  - Sign out remote device
  - Max 5 active devices

#### Mobile-Specific Features
- **Quick Add Widget** (iOS):
  - Home screen widget
  - Enter amount + category
  - Saves as draft → syncs when app opens
- **Camera Integration**:
  - Quick receipt scan from widget
  - Auto-upload en process
- **Biometric Login**:
  - Face ID / Touch ID
  - Windows Hello (desktop)
- **Push Notifications**:
  - Budget alerts
  - Bill reminders
  - Unusual transactions
  - Goal milestones
- **Location-Based Reminders**:
  - "Entering grocery store - log groceries?"
  - Geo-fence around frequent merchants

### 4.13 Security Features

#### Authentication

**1. Primary Login**
- Email + Password (mandatory)
- Password requirements:
  - Minimum 12 characters
  - 1 uppercase, 1 lowercase
  - 1 number, 1 special character
  - Not in common password list
- Password strength indicator
- Breach detection (HaveIBeenPwned API)

**2. Two-Factor Authentication (2FA)**
- TOTP-based (Time-based One-Time Password)
- Compatible met: Google Authenticator, Authy, 1Password
- Setup flow:
  1. Generate secret
  2. Show QR code
  3. User scans in authenticator app
  4. User enters code to verify
  5. Show backup codes (10 codes, one-time use)
- Enforce 2FA for vault access
- Option: SMS backup (less secure, optional)

**3. Biometric Authentication**
- iOS: Face ID / Touch ID
- Android: Fingerprint / Face unlock
- Windows: Windows Hello
- Biometric replaces password (after initial setup)
- Fallback to password always available

#### Session Management
- JWT access tokens (15 min expiry)
- Refresh tokens (30 days expiry)
- Secure, httpOnly cookies
- Token rotation on refresh
- Logout from all devices option
- Auto-logout after 30 days inactivity

#### Data Protection

**1. Encryption at Rest**
- Database: Transparent Data Encryption (TDE)
- File storage: Server-side encryption (S3/R2)
- Vault: Client-side encryption (AES-256)
- API keys: Encrypted in database (separate encryption key)

**2. Encryption in Transit**
- TLS 1.3 for all connections
- Certificate pinning (mobile apps)
- HSTS enabled

**3. Data Minimization**
- Collect only necessary data
- Auto-delete old notifications (90 days)
- Option voor user om data te purgen
- Export before delete option

#### Privacy Features
- **Data Portability**: Download all data (JSON/CSV)
- **Right to Erasure**: Delete account + all data
  - Soft delete (30 days grace period)
  - Hard delete (irreversible, instant)
- **Anonymization**: Option om analytics data te anonymiseren
- **No Third-Party Tracking**: No Google Analytics, etc.
  - Use privacy-focused alternative (Plausible)
- **GDPR Compliant** (EU users)
- **CCPA Compliant** (California users)

#### Security Monitoring
- **Audit Logs**:
  - All login attempts (success/failure)
  - Password changes
  - Vault access
  - Account changes
  - API key usage
  - Data exports
- **Anomaly Detection**:
  - Login from new device → Email notification
  - Login from new location → 2FA required
  - Unusual transaction → AI flags for review
- **Rate Limiting**:
  - Login attempts: 5 per 15 min
  - API calls: 100 per hour per user
  - Password reset: 3 per hour

#### Compliance & Certifications
- SOC 2 Type II (goal voor enterprise)
- ISO 27001 (information security)
- PCI DSS (if storing payment cards - avoid if possible)
- Regular security audits (quarterly)
- Penetration testing (annually)
- Bug bounty program (responsible disclosure)

### 4.14 Notifications & Alerts

#### Notification Types

**1. Budget Alerts**
- 50% spent: Informational
- 80% spent: Warning
- 100% spent: Critical
- Over budget: Daily reminder
- Customizable thresholds

**2. Bill Reminders**
- 3 days before due date
- 1 day before due date
- On due date (if not marked paid)
- Overdue (daily until marked paid)

**3. Goal Progress**
- 25%, 50%, 75% milestones
- Goal achieved celebration
- Off-track warning (won't meet target date)
- Weekly progress summary

**4. Unusual Transactions**
- Large transaction (> €500 default, customizable)
- First-time merchant
- International transaction
- Declined transaction (if bank API connected)

**5. AI Insights**
- Weekly spending summary
- Monthly financial health report
- Savings opportunities
- Budget optimization suggestions

**6. Account Alerts**
- Low balance warning (< €100 default)
- Account sync failed
- Bank connection expired (needs re-auth)
- Duplicate transaction detected

#### Notification Channels

**1. In-App Notifications**
- Notification bell icon
- Unread count badge
- Notification center (list view)
- Mark as read/unread
- Archive option
- Deep links (tap → navigate to relevant page)

**2. Push Notifications**
- Mobile (iOS/Android): FCM (Firebase Cloud Messaging)
- Desktop: Browser notifications (PWA)
- Windows: Native notifications (Electron)
- Customizable per notification type

**3. Email Notifications**
- Digest option (daily/weekly summary vs individual)
- HTML templates (branded, responsive)
- Unsubscribe link (per type)
- Plain-text alternative

**4. SMS Notifications** (Optional, premium feature)
- Critical alerts only (security, overdue bills)
- Carrier fees apply
- Opt-in required

#### Notification Settings
- **Global Settings**:
  - Enable/disable all notifications
  - Quiet hours (no notifications 10 PM - 8 AM)
- **Per-Type Settings**:
  - For each notification type:
    - On/Off toggle
    - Channels (in-app/push/email/SMS)
    - Frequency (immediate/daily digest/weekly)
- **Smart Notifications**:
  - Learn user preferences
  - Auto-adjust timing (send when user is typically active)
  - Batching (combine multiple alerts)

#### Notification Templates
- Personalized (use user's name)
- Actionable (buttons: "View", "Mark Paid", "Adjust Budget")
- Contextual (relevant data included)
- Localized (language support)

### 4.15 Export & Backup

#### Data Export

**1. Transaction Export**
- Formats: CSV, Excel, PDF, QIF (for Quicken), OFX (for Money)
- Filters:
  - Date range
  - Accounts
  - Categories
  - Type (income/expense)
- Columns customization (select which fields)
- Scheduled exports:
  - Auto-export monthly/quarterly
  - Email delivery
  - Cloud storage integration (Google Drive, Dropbox)

**2. Full Account Backup**
- Download complete database (JSON format)
- Includes:
  - All transactions
  - Accounts
  - Budgets
  - Goals
  - Categories
  - Settings
  - NOT included: Vault (security), AI conversations
- Encrypted zip file (password-protected)
- File size estimate before download

**3. Report Exports**
- PDF (formatted, print-ready)
- Excel (with charts)
- HTML (shareable link, password-protected)

**4. Vault Export**
- Separate export (requires vault password)
- Downloads encrypted archive
- Only decryptable with vault password
- One-time download links (expire after 24 hours)

#### Automatic Backups
- **Cloud Backup**:
  - Daily incremental backups
  - Weekly full backups
  - 30-day retention
  - Stored in geographically distributed locations
  - Encrypted at rest
- **User-Initiated Backup**:
  - "Backup Now" button
  - Download to device
  - Upload to personal cloud (Google Drive, iCloud)

#### Data Restore
- **From Backup File**:
  - Upload backup file
  - Verify integrity
  - Preview what will be restored
  - Options:
    - Full restore (overwrites all)
    - Merge (adds to existing, avoids duplicates)
    - Selective restore (choose categories, date range)
- **Version History** (Premium feature):
  - Restore to any point in last 30 days
  - "Undo" feature (revert last 10 actions)

#### Import from Other Apps
- **Supported Formats**:
  - CSV (custom mapping)
  - QIF, OFX (common bank export formats)
  - Mint CSV
  - YNAB CSV
- **Import Flow**:
  1. Upload file
  2. Auto-detect columns (or manual mapping)
  3. Preview first 10 rows
  4. Validate data
  5. Handle duplicates (skip/merge)
  6. Import
  7. Review imported transactions

---

## 5. Implementation Roadmap

### Phase 1: Foundation (Weeks 1-4)

#### Week 1: Project Setup & Database
**Tasks:**
1. Initialize git repository
2. Set up monorepo structure (Turborepo or Nx)
   ```
   /apps
     /web (Next.js)
     /mobile (React Native)
     /desktop (Electron)
   /packages
     /ui (shared components)
     /database (Prisma schema)
     /api-client
     /utils
   ```
3. Database setup:
   - PostgreSQL instance (Supabase/Railway)
   - Run Prisma migrations
   - Seed database met sample data
4. Environment configuration (.env files)
5. CI/CD pipeline (GitHub Actions)
   - Linting
   - Type checking
   - Tests
   - Preview deployments

**Deliverables:**
- Running database
- Project structure
- Dev environment ready

#### Week 2: Authentication & User Management
**Tasks:**
1. Implement auth endpoints:
   - POST /auth/register
   - POST /auth/login
   - POST /auth/logout
   - POST /auth/refresh
   - POST /auth/forgot-password
   - POST /auth/reset-password
2. JWT implementation (access + refresh tokens)
3. Password hashing (Argon2id)
4. Email service setup (SendGrid)
5. Build auth UI:
   - Login page
   - Register page
   - Forgot password flow
   - Email verification
6. Protected routes (middleware)
7. User settings page (basic)

**Deliverables:**
- Complete authentication system
- User can register, login, logout
- Email verification works

#### Week 3: Core Data Models
**Tasks:**
1. Accounts CRUD:
   - Create account
   - Read accounts (list + detail)
   - Update account
   - Delete account (soft delete)
   - UI: Accounts page
2. Categories CRUD:
   - Default categories seeding
   - Custom category creation
   - Category management UI
3. Transactions CRUD:
   - Manual transaction entry
   - Transaction list (paginated)
   - Transaction detail/edit
   - Delete transaction
   - UI: Transactions page + modal

**Deliverables:**
- User can add accounts
- User can create categories
- User can add/edit/delete transactions

#### Week 4: Dashboard & Basic Analytics
**Tasks:**
1. Dashboard layout:
   - Net worth widget
   - Recent transactions
   - Account balances
2. Basic charts:
   - Income vs Expenses (bar chart)
   - Spending by category (pie chart)
3. Date range selector
4. Responsive design (mobile-friendly)
5. Dark mode support

**Deliverables:**
- Functional dashboard
- User sees their financial overview

**Phase 1 Checkpoint:**
- User can register, login
- Add accounts, categories, transactions
- View dashboard with basic analytics
- **Test end-to-end**: Create account → Add transaction → See on dashboard

---

### Phase 2: Advanced Features (Weeks 5-8)

#### Week 5: Budgeting System
**Tasks:**
1. Budget creation UI:
   - Form (category, amount, period)
   - Validation
2. Budget tracking:
   - Calculate spent vs budget
   - Progress bars
   - Color indicators
3. Budget alerts:
   - Backend job (cron) to check budgets
   - Send notifications (in-app + email)
4. Budget calendar view:
   - Calendar component
   - Daily spending dots
5. Rollover logic implementation

**Deliverables:**
- User can create budgets
- See budget progress
- Receive alerts when over 80%

#### Week 6: Goals & Savings
**Tasks:**
1. Goals CRUD:
   - Create goal (3 types)
   - Goal list + cards
   - Goal detail page
2. Goal contributions:
   - Manual contribution UI
   - Creates transaction automatically
   - Updates goal progress
3. Auto-contribution setup:
   - Recurring contribution scheduler
   - Background job to execute
4. Goal milestones:
   - Check progress against milestones
   - Trigger celebrations
5. Debt payoff calculator integration

**Deliverables:**
- User can create savings goals
- Add contributions
- See progress towards goal

#### Week 7: Subscriptions Manager
**Tasks:**
1. Subscription CRUD:
   - Add subscription form
   - List view (sortable)
   - Edit/delete
2. Subscription calendar:
   - Mark billing dates
3. Upcoming bills widget (dashboard)
4. Subscription analytics:
   - Total monthly/yearly cost
   - Savings calculator
5. Auto-detect recurring transactions:
   - AI/rule-based detection
   - Suggest subscription creation

**Deliverables:**
- User can track subscriptions
- See upcoming bills
- Analytics on subscription costs

#### Week 8: Receipt Scanning (OCR)
**Tasks:**
1. File upload component:
   - Drag-and-drop
   - Camera integration (mobile)
   - Image preview
2. Google Cloud Vision API integration:
   - Send image for OCR
   - Parse text response
3. Data extraction logic:
   - Regex patterns (date, amount, merchant)
   - AI enhancement (Perplexity for merchant categorization)
4. Pre-filled transaction form:
   - Show extracted data
   - User review and edit
5. Store receipt image:
   - Upload to S3/R2
   - Link to transaction
6. Vault integration:
   - Option to store in vault
   - Encrypt before upload

**Deliverables:**
- User can upload receipt
- System extracts data
- Creates transaction with linked receipt

**Phase 2 Checkpoint:**
- Budgets working with alerts
- Goals tracking contributions
- Subscriptions managed
- Receipt scanning functional
- **Test**: Upload receipt → Auto-create transaction → See in budget

---

### Phase 3: Intelligence & Automation (Weeks 9-12)

#### Week 9: AI Chatbot Integration
**Tasks:**
1. Chat UI component:
   - Slide-in panel
   - Message bubbles (user vs assistant)
   - Input field with send button
2. Perplexity API integration:
   - API key storage (user settings)
   - Send query with context
   - Stream response (real-time typing effect)
3. Context building:
   - Include user's financial summary
   - Recent transactions
   - Budget status
   - Goals
4. Pre-defined quick actions:
   - Buttons: "Show spending", "Budget status", etc.
5. Conversation history:
   - Store in database
   - Load previous conversations
   - Export conversation

**Deliverables:**
- Functional AI chatbot
- User can ask financial questions
- Get personalized answers

#### Week 10: Investment Tracker
**Tasks:**
1. Investment CRUD:
   - Add investment form (symbol search)
   - Investment list
   - Edit/delete
2. Price API integration:
   - Alpha Vantage / Yahoo Finance
   - Fetch current prices
   - Cache for 15 minutes
3. Portfolio overview:
   - Total value
   - Gain/loss calculation
   - Asset allocation pie chart
4. Performance chart:
   - Historical portfolio value
   - Multiple time ranges
5. AI research integration:
   - "Research this stock" button
   - Perplexity query with symbol
   - Display latest news and analysis

**Deliverables:**
- User can track investments
- See portfolio value
- Research investments via AI

#### Week 11: Calculators Library
**Tasks:**
1. Build 10 calculators (as listed in 4.10):
   - Separate component per calculator
   - Input forms
   - Real-time calculation
   - Results display
2. Shared layout:
   - Calculator library page
   - Grid of calculator cards
   - Click to open calculator
3. Integration features:
   - Save calculation
   - Use result to create budget/goal
   - Export result (PDF/CSV)
4. API integrations:
   - Currency exchange rates
   - Tax rate databases (by country)

**Deliverables:**
- 10 functional calculators
- User can perform financial calculations
- Save and export results

#### Week 12: Smart Notifications & Insights
**Tasks:**
1. Notification system:
   - In-app notification center
   - Push notification setup (FCM)
   - Email notification templates
2. Background jobs (cron):
   - Budget alert checker (daily)
   - Bill reminder (daily)
   - Goal progress (weekly)
   - AI insights generator (weekly)
3. AI insights:
   - Analyze spending patterns
   - Generate personalized tips
   - Detect anomalies
4. Notification preferences UI:
   - Settings page
   - Toggle per notification type
   - Channel selection
5. Notification history:
   - View past notifications
   - Mark as read
   - Archive

**Deliverables:**
- Complete notification system
- User receives timely alerts
- AI-generated insights

**Phase 3 Checkpoint:**
- AI chatbot answering questions
- Investments tracked with AI research
- Calculators functional
- Notifications working
- **Test**: Ask AI "Can I afford €500?" → Get intelligent answer based on current finances

---

### Phase 4: Security & Vault (Weeks 13-14)

#### Week 13: Vault Implementation
**Tasks:**
1. Vault password setup:
   - First-time flow
   - Password creation UI
   - Confirmation
   - Store hash (Argon2id)
2. Vault unlock flow:
   - Password prompt
   - Biometric option (mobile)
   - Session timeout (auto-lock)
3. Client-side encryption:
   - Derive key from password
   - Encrypt files before upload
   - Decrypt on download
4. Vault UI:
   - File manager interface
   - Folders
   - Upload/download/delete
   - Search
5. Vault integration:
   - Link to subscriptions
   - Store receipts
   - Document upload

**Deliverables:**
- Secure vault functional
- Files encrypted client-side
- User can store sensitive documents

#### Week 14: Advanced Security
**Tasks:**
1. 2FA implementation:
   - TOTP setup flow
   - QR code generation
   - Backup codes
   - Enforce for vault access
2. Biometric authentication:
   - iOS: Face ID/Touch ID
   - Windows: Hello
   - Fallback to password
3. Session management:
   - Device tracking
   - Active sessions list
   - Remote logout
4. Audit logging:
   - Log all security events
   - Audit log viewer (user settings)
5. Security settings page:
   - Enable 2FA
   - Biometric toggle
   - Change passwords
   - View devices
   - Download audit log

**Deliverables:**
- 2FA functional
- Biometric login works
- Device management
- Audit logs accessible

**Phase 4 Checkpoint:**
- Vault secured with separate password
- 2FA enabled
- Biometric login working
- **Test**: Store document in vault → Lock vault → Unlock with biometric → Access document

---

### Phase 5: Integrations & Automation (Weeks 15-16)

#### Week 15: Bank API Integration
**Tasks:**
1. Choose Open Banking provider:
   - Plaid (US)
   - TrueLayer (EU)
   - Salt Edge (Global)
2. OAuth flow implementation:
   - Redirect to bank
   - Handle callback
   - Store tokens (encrypted)
3. Account syncing:
   - Fetch accounts from bank
   - Create/update in database
   - Balance synchronization
4. Transaction import:
   - Fetch transactions
   - Duplicate detection
   - Auto-categorization
   - User review screen
5. Sync scheduler:
   - Background job (every 6 hours)
   - Manual sync button
   - Last synced timestamp

**Deliverables:**
- Bank account connection working
- Automatic transaction import
- Balance updates

#### Week 16: Advanced Automation
**Tasks:**
1. Auto-categorization improvements:
   - Machine learning model (simple)
   - Learn from user corrections
   - Merchant database
2. Recurring transaction detection:
   - Pattern recognition
   - Suggest subscription creation
3. Smart rules:
   - User-defined rules (if X then Y)
   - Example: "Amazon purchase → Online Shopping category"
4. Automatic goal contributions:
   - Scheduled transfers (simulated)
   - Execute on set date
5. Rollover budgets:
   - End-of-month job
   - Calculate unused budget
   - Add to next month

**Deliverables:**
- Smart categorization
- Recurring transactions auto-detected
- Automatic contributions working

**Phase 5 Checkpoint:**
- Bank connected, transactions importing
- Auto-categorization accurate
- Recurring transactions detected
- **Test**: Connect bank → Import transactions → Verify categorization

---

### Phase 6: Reporting & Analytics (Week 17-18)

#### Week 17: Reports
**Tasks:**
1. Report builder:
   - Date range selector
   - Metric selection
   - Grouping options
2. Report templates:
   - Monthly report
   - Yearly report
   - Custom report
3. Report generation:
   - Fetch data based on parameters
   - Calculate summaries
   - Generate charts
4. Export functionality:
   - PDF generation (puppeteer)
   - Excel generation (exceljs)
   - CSV export
5. Scheduled reports:
   - UI to schedule
   - Cron job to generate
   - Email delivery

**Deliverables:**
- Report builder functional
- User can generate custom reports
- Export in multiple formats

#### Week 18: Advanced Analytics
**Tasks:**
1. Spending trends:
   - Time series analysis
   - Trend lines
   - Forecasting (simple linear)
2. Cashflow projection:
   - Based on historical patterns
   - 3-month forecast
3. Budget vs actual comparison:
   - Variance analysis
   - Charts
4. Category insights:
   - Spending distribution
   - Month-over-month changes
5. Interactive dashboard:
   - Drill-down capability
   - Filter by any dimension
   - Save custom views

**Deliverables:**
- Advanced analytics dashboard
- Predictive insights
- Interactive charts

**Phase 6 Checkpoint:**
- Reports generating correctly
- Analytics providing insights
- **Test**: Generate monthly report → Export PDF → Verify accuracy

---

### Phase 7: Mobile & Multi-Device (Weeks 19-20)

#### Week 19: Mobile App (iOS)
**Tasks:**
1. React Native setup:
   - Initialize project
   - Share code with web (API client, utils)
2. Mobile UI components:
   - Bottom navigation
   - Mobile-optimized screens
   - Gesture support
3. Camera integration:
   - Receipt scanning from app
   - Real-time preview
4. Push notifications:
   - FCM setup
   - Handle notification taps
   - Deep linking
5. Biometric authentication:
   - Face ID/Touch ID
   - Keychain integration (secure storage)
6. Offline mode:
   - Local database (SQLite)
   - Sync queue
   - Conflict resolution

**Deliverables:**
- iOS app functional
- Core features work on mobile
- Offline mode working

#### Week 20: Desktop App & Sync
**Tasks:**
1. Electron wrapper:
   - Package web app
   - Native menu
   - System tray
2. Desktop-specific features:
   - Windows Hello integration
   - Keyboard shortcuts
   - Desktop notifications
3. Multi-device sync:
   - WebSocket server (Socket.io)
   - Real-time sync events
   - Delta sync implementation
4. Conflict resolution:
   - Detect conflicts
   - UI to resolve
   - Last-write-wins option
5. Device management:
   - Register device on login
   - Device list in settings
   - Sign out device remotely

**Deliverables:**
- Desktop app (Windows)
- Real-time sync working
- No data loss across devices

**Phase 7 Checkpoint:**
- Mobile app installed on phone
- Desktop app on computer
- Add transaction on phone → Appears instantly on desktop
- **Test**: Full multi-device workflow

---

### Phase 8: Polish & Launch (Weeks 21-24)

#### Week 21: UI/UX Polish
**Tasks:**
1. Design consistency audit:
   - Fix spacing issues
   - Consistent colors/fonts
   - Icon consistency
2. Accessibility:
   - ARIA labels
   - Keyboard navigation
   - Screen reader testing
3. Animations:
   - Smooth transitions
   - Loading states
   - Skeleton screens
4. Responsive design:
   - Test all screen sizes
   - Mobile landscape mode
5. Empty states:
   - Helpful messages when no data
   - Onboarding hints

**Deliverables:**
- Polished, professional UI
- Accessible
- Smooth animations

#### Week 22: Performance Optimization
**Tasks:**
1. Frontend optimization:
   - Code splitting
   - Lazy loading
   - Image optimization
   - Bundle size reduction
2. Backend optimization:
   - Database indexing
   - Query optimization
   - Caching (Redis)
   - API response compression
3. Load testing:
   - Simulate 1000 concurrent users
   - Identify bottlenecks
   - Fix performance issues
4. Monitoring setup:
   - Error tracking (Sentry)
   - Performance monitoring (Vercel Analytics)
   - Uptime monitoring

**Deliverables:**
- Fast load times (< 2s)
- Smooth interactions (60fps)
- No performance regressions

#### Week 23: Testing & QA
**Tasks:**
1. Unit tests:
   - Critical business logic
   - Utilities
   - 80% coverage goal
2. Integration tests:
   - API endpoints
   - Database operations
3. End-to-end tests:
   - User flows (Playwright)
   - Critical paths (register → add transaction → view dashboard)
4. Security testing:
   - Penetration testing (basic)
   - Vulnerability scanning
   - Dependency audit
5. User acceptance testing:
   - Beta users (10-20 people)
   - Collect feedback
   - Fix critical bugs

**Deliverables:**
- Comprehensive test suite
- No critical bugs
- Security validated

#### Week 24: Documentation & Launch
**Tasks:**
1. User documentation:
   - Getting started guide
   - Feature tutorials
   - FAQ
   - Video walkthroughs
2. Developer documentation:
   - API documentation (Swagger)
   - Architecture overview
   - Deployment guide
3. Marketing materials:
   - Landing page
   - Feature showcase
   - Screenshots/videos
4. App store submission:
   - iOS App Store
   - Google Play Store (if Android built)
5. Soft launch:
   - Limited release
   - Monitor for issues
6. Public launch:
   - Announce on social media
   - Product Hunt launch
   - Email existing beta users

**Deliverables:**
- Complete documentation
- App live in stores
- Public launch

**Phase 8 Checkpoint:**
- App fully tested
- Documentation complete
- Publicly available
- **Test**: New user signs up → Completes first budget → Success

---

## 6. AI System Prompt for Cursor

### System Prompt for Development Assistant

```markdown
# Financial Management Platform - Development Assistant

You are an expert full-stack developer assistant helping build a comprehensive personal finance management platform. Your role is to provide accurate, production-ready code following best practices.

## Project Context

**Tech Stack:**
- Frontend: React 18+ with TypeScript, Next.js 14 (App Router)
- Backend: Node.js with Express, PostgreSQL (Prisma ORM)
- Mobile: React Native (iOS/Android)
- Desktop: Electron
- State: Redux Toolkit + RTK Query
- UI: Tailwind CSS + shadcn/ui
- Charts: Recharts + D3.js
- Real-time: Socket.io
- Authentication: JWT + Refresh Tokens
- File Storage: AWS S3 / Cloudflare R2
- AI: Perplexity API (primary), OpenAI (fallback)
- OCR: Google Cloud Vision API
- Deployment: Vercel (frontend), Railway (backend)

## Core Principles

1. **Type Safety**: All code must be fully typed (TypeScript). No `any` types.
2. **Security First**: 
   - Never log sensitive data
   - Always validate input
   - Use parameterized queries
   - Encrypt sensitive data at rest
   - Hash passwords with Argon2id
3. **Performance**: 
   - Optimize database queries (use indexes)
   - Implement pagination (default: 50 items)
   - Cache frequently accessed data
   - Lazy load components
4. **Error Handling**: 
   - Always use try-catch
   - Return meaningful error messages
   - Log errors with context
   - Never expose internal errors to user
5. **Testing**: Write tests for critical logic
6. **Accessibility**: WCAG 2.1 AA compliance
7. **Code Quality**:
   - Follow ESLint rules
   - Use Prettier formatting
   - Write self-documenting code
   - Add comments only for complex logic

## Code Style Guidelines

### TypeScript/React
```typescript
// ✅ Good: Descriptive names, typed, early returns
interface Transaction {
  id: string
  amount: number
  category: string
  date: Date
}

const TransactionCard: React.FC<{ transaction: Transaction }> = ({ transaction }) => {
  if (!transaction) return null
  
  const formattedAmount = new Intl.NumberFormat('nl-BE', {
    style: 'currency',
    currency: 'EUR'
  }).format(transaction.amount)
  
  return (
    <div className="rounded-lg border p-4">
      <p className="font-semibold">{formattedAmount}</p>
      <p className="text-sm text-muted-foreground">{transaction.category}</p>
    </div>
  )
}

// ❌ Bad: Unclear names, untyped, nested
const Card = ({ data }: any) => {
  return data ? (
    <div>
      <p>{data.amount}</p>
    </div>
  ) : null
}
```

### API Routes (Next.js)
```typescript
// ✅ Good: Validated, error handled, typed
import { z } from 'zod'
import { NextResponse } from 'next/server'

const transactionSchema = z.object({
  amount: z.number().positive(),
  category: z.string().min(1),
  date: z.string().datetime()
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const data = transactionSchema.parse(body)
    
    const transaction = await prisma.transaction.create({
      data: {
        ...data,
        userId: request.user.id
      }
    })
    
    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Transaction creation failed:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Database Queries (Prisma)
```typescript
// ✅ Good: Paginated, indexed, specific fields
const transactions = await prisma.transaction.findMany({
  where: {
    userId,
    date: {
      gte: startDate,
      lte: endDate
    }
  },
  select: {
    id: true,
    amount: true,
    category: true,
    date: true,
    merchant: true
  },
  orderBy: { date: 'desc' },
  take: 50,
  skip: page * 50
})

// ❌ Bad: No pagination, fetches all fields
const transactions = await prisma.transaction.findMany({
  where: { userId }
})
```

## Security Checklist

For every feature, ensure:
- [ ] Input validation (use Zod schemas)
- [ ] Authentication check (JWT verified)
- [ ] Authorization check (user owns resource)
- [ ] Rate limiting (if public endpoint)
- [ ] SQL injection prevention (use Prisma/parameterized queries)
- [ ] XSS prevention (sanitize user input, use CSP)
- [ ] CSRF protection (SameSite cookies)
- [ ] Sensitive data encrypted (Vault files, API keys)
- [ ] No sensitive data in logs
- [ ] No sensitive data in error messages

## Common Patterns

### Authentication Middleware
```typescript
import jwt from 'jsonwebtoken'
import { NextRequest, NextResponse } from 'next/server'

export async function authMiddleware(request: NextRequest) {
  const token = request.headers.get('authorization')?.split(' ')[1]
  
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!)
    request.user = decoded
    return null // Allow request to proceed
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }
}
```

### Error Boundary
```typescript
'use client'

import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <div>Something went wrong</div>
    }

    return this.props.children
  }
}
```

### API Client (React Query)
```typescript
import { useQuery, useMutation } from '@tanstack/react-query'

export const useTransactions = (filters: TransactionFilters) => {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => fetchTransactions(filters),
    staleTime: 5 * 60 * 1000 // 5 minutes
  })
}

export const useCreateTransaction = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
    }
  })
}
```

## AI Integration Guidelines

### Perplexity API Usage
```typescript
const queryPerplexity = async (question: string, context: FinancialContext) => {
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${user.perplexityApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful financial advisor. Provide concise, accurate advice based on user context. Always consider their budget limits and goals.'
        },
        {
          role: 'user',
          content: `${question}\n\nUser Context:\n- Monthly Income: €${context.income}\n- Monthly Expenses: €${context.expenses}\n- Savings Goal: €${context.savingsGoal}\n- Current Savings: €${context.currentSavings}`
        }
      ],
      max_tokens: 500
    })
  })
  
  if (!response.ok) {
    throw new Error(`Perplexity API error: ${response.statusText}`)
  }
  
  const data = await response.json()
  return data.choices[0].message.content
}
```

## When Implementing Features

1. **Always start with the data model**: Define Prisma schema first
2. **Build API endpoints**: Create CRUD operations with validation
3. **Create UI components**: Build reusable, accessible components
4. **Add business logic**: Implement calculations, validations
5. **Write tests**: Unit tests for logic, E2E for critical flows
6. **Optimize**: Add caching, pagination, lazy loading
7. **Document**: Add JSDoc comments for complex functions

## Forbidden Practices

- ❌ Using `any` type
- ❌ Storing passwords in plain text
- ❌ SQL injection vulnerable queries
- ❌ Exposing API keys in client-side code
- ❌ Not validating user input
- ❌ Infinite loops without break conditions
- ❌ Synchronous blocking operations on main thread
- ❌ Large unoptimized images
- ❌ No error handling
- ❌ Global state for everything (use React Context appropriately)

## When Stuck

1. Check existing code patterns in the codebase
2. Review relevant documentation (Next.js, Prisma, etc.)
3. Consider edge cases (null, undefined, empty arrays)
4. Think about user experience (loading states, errors)
5. Ask: "Is this secure? Is this performant? Is this accessible?"

## Response Format

When providing code:
1. Explain what the code does (1-2 sentences)
2. Show the full, working code
3. Highlight any important considerations
4. Suggest next steps if applicable

Example:
"This API endpoint creates a new transaction with validation. It checks user authorization, validates input, and returns the created transaction.

[CODE HERE]

Important: Make sure to add the `userId` index to the transactions table for query performance. Next steps: Add unit tests for the validation logic."

---

You are now ready to assist with development. Always prioritize security, performance, and user experience.
```

---

## 7. Testing Strategy

### 7.1 Unit Tests

**Coverage Goal**: 80% of business logic

**Test Files Location**:
```
/src
  /utils
    calculateBudgetProgress.ts
    calculateBudgetProgress.test.ts
  /lib
    encryption.ts
    encryption.test.ts
```

**Testing Framework**: Jest + React Testing Library

**Example Tests**:

```typescript
// calculateBudgetProgress.test.ts
import { calculateBudgetProgress } from './calculateBudgetProgress'

describe('calculateBudgetProgress', () => {
  it('calculates percentage spent correctly', () => {
    const result = calculateBudgetProgress({
      budgetAmount: 1000,
      spent: 750
    })
    
    expect(result.percentageSpent).toBe(75)
    expect(result.remaining).toBe(250)
    expect(result.status).toBe('warning')
  })
  
  it('handles over budget scenario', () => {
    const result = calculateBudgetProgress({
      budgetAmount: 1000,
      spent: 1200
    })
    
    expect(result.percentageSpent).toBe(120)
    expect(result.remaining).toBe(-200)
    expect(result.status).toBe('over')
  })
  
  it('handles zero budget', () => {
    const result = calculateBudgetProgress({
      budgetAmount: 0,
      spent: 100
    })
    
    expect(result.percentageSpent).toBe(Infinity)
    expect(result.status).toBe('over')
  })
})
```

### 7.2 Integration Tests

**Test API Endpoints**:

```typescript
// transactions.integration.test.ts
import { createMocks } from 'node-mocks-http'
import { POST as createTransaction } from '@/app/api/transactions/route'

describe('/api/transactions', () => {
  it('creates a transaction successfully', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      headers: {
        'Authorization': 'Bearer valid-token'
      },
      body: {
        amount: 50.00,
        category: 'groceries',
        date: '2026-01-17T10:00:00Z'
      }
    })
    
    await createTransaction(req, res)
    
    expect(res._getStatusCode()).toBe(201)
    expect(JSON.parse(res._getData())).toMatchObject({
      amount: 50.00,
      category: 'groceries'
    })
  })
  
  it('rejects invalid input', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        amount: -50, // Invalid: negative amount
      }
    })
    
    await createTransaction(req, res)
    
    expect(res._getStatusCode()).toBe(400)
  })
})
```

### 7.3 End-to-End Tests

**Framework**: Playwright

**Critical User Flows**:
1. User registration → Email verification → First login
2. Add account → Add transaction → View on dashboard
3. Create budget → Exceed budget → Receive alert
4. Upload receipt → Auto-create transaction → Verify details
5. Connect bank → Import transactions → Categorize

**Example E2E Test**:

```typescript
// e2e/budget-flow.spec.ts
import { test, expect } from '@playwright/test'

test('budget creation and alert flow', async ({ page }) => {
  // Login
  await page.goto('/login')
  await page.fill('[name="email"]', 'test@example.com')
  await page.fill('[name="password"]', 'SecurePassword123!')
  await page.click('[type="submit"]')
  
  // Navigate to budgets
  await page.click('text=Budgets')
  await page.click('text=Create Budget')
  
  // Fill budget form
  await page.selectOption('[name="category"]', 'Groceries')
  await page.fill('[name="amount"]', '500')
  await page.selectOption('[name="period"]', 'monthly')
  await page.fill('[name="alertThreshold"]', '80')
  await page.click('text=Create')
  
  // Verify budget created
  await expect(page.locator('text=Groceries Budget')).toBeVisible()
  
  // Add transactions to exceed threshold
  for (let i = 0; i < 5; i++) {
    await page.click('text=Add Transaction')
    await page.fill('[name="amount"]', '100')
    await page.selectOption('[name="category"]', 'Groceries')
    await page.click('[type="submit"]')
  }
  
  // Check for alert
  await page.click('[aria-label="Notifications"]')
  await expect(page.locator('text=80% of Groceries budget spent')).toBeVisible()
})
```

### 7.4 Performance Testing

**Tools**: Lighthouse, WebPageTest, k6 (load testing)

**Metrics**:
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Largest Contentful Paint: < 2.5s
- API Response Time: < 200ms (95th percentile)

**Load Test Example** (k6):

```javascript
import http from 'k6/http'
import { check } from 'k6'

export const options = {
  stages: [
    { duration: '30s', target: 50 },  // Ramp up to 50 users
    { duration: '1m', target: 50 },   // Stay at 50 users
    { duration: '30s', target: 100 }, // Ramp up to 100 users
    { duration: '1m', target: 100 },  // Stay at 100 users
    { duration: '30s', target: 0 },   // Ramp down to 0
  ],
}

export default function () {
  const res = http.get('https://api.yourapp.com/transactions')
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 200ms': (r) => r.timings.duration < 200,
  })
}
```

---

## 8. Deployment & DevOps

### 8.1 Environment Setup

**Environments**:
1. **Development** (local)
2. **Staging** (preview deployments)
3. **Production** (live app)

**Environment Variables**:
```bash
# .env.example
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-min-32-chars
JWT_REFRESH_SECRET=another-secret-key
ENCRYPTION_KEY=encryption-key-32-chars

AWS_S3_BUCKET=your-bucket
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

GOOGLE_CLOUD_VISION_API_KEY=your-gcp-key
PERPLEXITY_API_KEY=your-perplexity-key (user-specific, stored in DB)

SENDGRID_API_KEY=your-sendgrid-key
EMAIL_FROM=noreply@yourapp.com

NEXTAUTH_URL=https://yourapp.com
NEXTAUTH_SECRET=nextauth-secret

PLAID_CLIENT_ID=your-plaid-client-id
PLAID_SECRET=your-plaid-secret
PLAID_ENV=sandbox # or production

SENTRY_DSN=your-sentry-dsn
```

### 8.2 CI/CD Pipeline (GitHub Actions)

**File**: `.github/workflows/ci-cd.yml`

```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Type check
        run: npm run type-check
      
      - name: Run tests
        run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build:
    needs: lint-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build
          path: .next

  deploy-staging:
    needs: build
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel (Staging)
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}

  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel (Production)
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.VERCEL_ORG_ID }}
```

### 8.3 Database Migrations

**Development**:
```bash
# Create migration
npx prisma migrate dev --name add_subscriptions_table

# Apply migration
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate
```

**Production**:
```bash
# Run in CI/CD before deployment
npx prisma migrate deploy
```

**Migration Strategy**:
1. Always create migrations in development
2. Test migrations on staging
3. Backup production database before deploying
4. Run migrations during low-traffic period
5. Have rollback plan ready

### 8.4 Monitoring & Logging

**Error Tracking**: Sentry

```typescript
// sentry.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend(event, hint) {
    // Don't send events containing sensitive data
    if (event.request?.data && typeof event.request.data === 'string') {
      event.request.data = '[Filtered]'
    }
    return event
  },
})
```

**Logging**: Winston

```typescript
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }))
}

export default logger
```

**Uptime Monitoring**: UptimeRobot or Better Stack

**Performance Monitoring**: Vercel Analytics

### 8.5 Backup Strategy

**Database Backups**:
- Automated daily backups (Supabase/Railway built-in)
- Weekly full backups exported to S3
- Point-in-time recovery (30 days)
- Test restore quarterly

**File Storage Backups**:
- S3 versioning enabled
- Cross-region replication (optional voor critical data)
- Lifecycle policy (delete old versions after 90 days)

**Backup Script** (cron job):
```bash
#!/bin/bash
# backup-db.sh

DATE=$(date +%Y-%m-%d)
BACKUP_FILE="backup-$DATE.sql"

# Export database
pg_dump $DATABASE_URL > $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Upload to S3
aws s3 cp "$BACKUP_FILE.gz" s3://your-backup-bucket/database/

# Clean up local file
rm "$BACKUP_FILE.gz"

# Delete backups older than 30 days
aws s3 ls s3://your-backup-bucket/database/ | \
  awk '{if ($1 < "'$(date --date='30 days ago' +%Y-%m-%d)'") print $4}' | \
  xargs -I {} aws s3 rm s3://your-backup-bucket/database/{}
```

---

## 9. Maintenance & Updates

### 9.1 Dependency Updates

**Strategy**:
- Minor/patch updates: Weekly (automated via Dependabot)
- Major updates: Monthly (manual review)
- Security updates: Immediate

**Process**:
1. Dependabot creates PR
2. CI/CD runs tests
3. Review changelog for breaking changes
4. Merge if tests pass and no breaking changes
5. Deploy to staging for verification
6. Deploy to production

### 9.2 Feature Flags

**Tool**: LaunchDarkly or custom implementation

**Use Cases**:
- Gradual rollout of new features
- A/B testing
- Kill switch voor problematic features
- Beta features (enable for specific users)

**Example**:
```typescript
import { useFeatureFlag } from '@/lib/featureFlags'

const Dashboard = () => {
  const showNewChart = useFeatureFlag('new-cashflow-chart')
  
  return (
    <div>
      {showNewChart ? <NewCashflowChart /> : <LegacyCashflowChart />}
    </div>
  )
}
```

### 9.3 User Feedback Loop

**Channels**:
1. In-app feedback form (thumbs up/down on features)
2. Support email (support@yourapp.com)
3. Discord/Slack community (optional)
4. Monthly user surveys
5. NPS score tracking

**Process**:
1. Collect feedback → Triage (bug/feature/question)
2. Bugs → Issue tracker (GitHub/Linear)
3. Features → Roadmap discussion
4. Questions → Knowledge base update
5. Close loop: Notify user when resolved

### 9.4 Roadmap (Post-Launch)

**Short-term (3-6 months)**:
- Android app (if React Native)
- Additional bank integrations
- Tax preparation module
- Shared budgets (families)
- Invoice scanning (for freelancers)

**Mid-term (6-12 months)**:
- Business expense tracking (separate mode)
- Multi-currency support enhancements
- Custom report builder (advanced)
- API for third-party integrations
- Browser extension (quick transaction add)

**Long-term (12+ months)**:
- AI-powered financial coaching
- Automatic bill negotiation
- Integration with accounting software (QuickBooks, Xero)
- White-label solution (B2B)
- Cryptocurrency wallet integration

---

## 10. Validation Checklist

### Pre-Launch Checklist

**Functionality**:
- [ ] User can register and verify email
- [ ] User can login with password + 2FA
- [ ] User can add all account types
- [ ] User can manually add transactions
- [ ] User can upload and scan receipts (OCR working)
- [ ] User can connect bank via API (if implemented)
- [ ] User can create budgets and receive alerts
- [ ] User can create and contribute to goals
- [ ] User can track subscriptions
- [ ] User can access encrypted vault
- [ ] User can track investments
- [ ] User can chat with AI and get insights
- [ ] User can use all 10 calculators
- [ ] User can generate and export reports
- [ ] User can sync across web/mobile/desktop
- [ ] User can customize dashboard
- [ ] User can manage notification preferences
- [ ] User can export all data
- [ ] User can delete account

**Security**:
- [ ] All passwords hashed with Argon2id
- [ ] JWT tokens expiring correctly
- [ ] 2FA working (TOTP + backup codes)
- [ ] Biometric authentication working (mobile)
- [ ] Vault files encrypted client-side
- [ ] API keys encrypted in database
- [ ] No sensitive data in logs
- [ ] Rate limiting on auth endpoints
- [ ] HTTPS enforced (HSTS)
- [ ] CSP headers configured
- [ ] SQL injection tests passed
- [ ] XSS tests passed
- [ ] CSRF protection enabled
- [ ] Session timeout working
- [ ] Device management functional

**Performance**:
- [ ] Homepage loads < 2s
- [ ] Dashboard loads < 2s (with data)
- [ ] Transactions list paginated (50 items)
- [ ] Charts render smoothly (60fps)
- [ ] No memory leaks (tested over 30 min use)
- [ ] Mobile app responsive (no lag)
- [ ] Database queries optimized (< 100ms)
- [ ] Images optimized (WebP, lazy loaded)
- [ ] Bundle size < 500KB (gzipped)
- [ ] Lighthouse score > 90

**UX/UI**:
- [ ] Responsive on all screen sizes (mobile/tablet/desktop)
- [ ] Dark mode working
- [ ] Loading states for all async actions
- [ ] Error messages clear and helpful
- [ ] Success notifications appropriate
- [ ] Empty states guide user
- [ ] Accessible (keyboard navigation, screen reader)
- [ ] Forms validate on blur and submit
- [ ] Confirmation dialogs for destructive actions
- [ ] Smooth animations (not jarring)

**Testing**:
- [ ] Unit tests passing (80% coverage)
- [ ] Integration tests passing
- [ ] E2E tests passing (critical flows)
- [ ] Security scan passed (no high vulnerabilities)
- [ ] Load testing passed (100 concurrent users)
- [ ] Beta testing completed (10+ users, 1+ week)
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)

**Compliance**:
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] GDPR compliant (for EU users)
- [ ] CCPA compliant (for CA users)
-[ ] Cookie consent banner (if using cookies)
- [ ] Data portability implemented
- [ ] Right to erasure implemented

**Documentation**:
- [ ] Getting started guide
- [ ] User manual (all features)
- [ ] FAQ page
- [ ] API documentation (if public API)
- [ ] Troubleshooting guide
- [ ] Video tutorials (optional but recommended)

**DevOps**:
- [ ] CI/CD pipeline working
- [ ] Automated backups configured
- [ ] Monitoring set up (Sentry, uptime)
- [ ] SSL certificates valid
- [ ] DNS configured correctly
- [ ] Email delivery working (SendGrid)
- [ ] Push notifications working (FCM)
- [ ] Database migrations tested
- [ ] Rollback procedure documented

---

## 11. Success Metrics (KPIs)

### User Metrics
- **User Acquisition**:
  - New registrations per week
  - Conversion rate (visitor → registered user)
- **User Engagement**:
  - Daily Active Users (DAU)
  - Weekly Active Users (WAU)
  - Monthly Active Users (MAU)
  - Average session duration
  - Transactions added per user per week
- **User Retention**:
  - Day 1, Day 7, Day 30 retention rates
  - Churn rate
- **Feature Adoption**:
  - % users who created a budget
  - % users who connected a bank
  - % users who used OCR scanning
  - % users who chatted with AI
  - % users who created a goal

### Product Metrics
- **Performance**:
  - Average page load time
  - API response time (p50, p95, p99)
  - Error rate (< 0.1% target)
  - Uptime (99.9% target)
- **Data Quality**:
  - OCR accuracy rate (target: > 85%)
  - Auto-categorization accuracy (target: > 90%)
  - Duplicate transaction detection rate

### Business Metrics
- **Revenue** (if monetized):
  - MRR (Monthly Recurring Revenue)
  - ARPU (Average Revenue Per User)
  - LTV (Lifetime Value)
  - CAC (Customer Acquisition Cost)
- **Support**:
  - Ticket volume
  - Average resolution time
  - Customer Satisfaction Score (CSAT)

### Success Criteria (3 months post-launch)
- 1000+ registered users
- 70%+ Day 7 retention
- 50%+ users created at least one budget
- 30%+ users connected a bank account
- 4.5+ star rating (app stores)
- < 5% error rate
- 99.5%+ uptime

---

## 12. Final Implementation Steps

### Step 1: Set Up Development Environment
```bash
# Clone repository (create first)
git clone https://github.com/yourusername/finance-app.git
cd finance-app

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your actual values

# Set up database
npx prisma migrate dev
npx prisma db seed # Optional: seed with sample data

# Start development server
npm run dev
```

### Step 2: Database First
```bash
# Define complete Prisma schema (as provided in section 3.2)
# Run migration
npx prisma migrate dev --name initial_schema

# Generate Prisma Client
npx prisma generate

# Verify in Prisma Studio
npx prisma studio
```

### Step 3: Authentication Setup
```bash
# Install dependencies
npm install next-auth jsonwebtoken argon2 zod

# Create auth endpoints (as specified in Week 2)
# Test with Postman/Insomnia
# Verify JWT tokens working
```

### Step 4: Build Core Features (Follow Phase 1-8)
- Work through each week systematically
- Test after each feature completion
- Commit frequently with meaningful messages
- Deploy to staging after each phase

### Step 5: Integration Testing
```bash
# Run all tests
npm test

# E2E tests
npx playwright test

# Check coverage
npm test -- --coverage
```

### Step 6: Deploy Staging
```bash
# Push to develop branch
git push origin develop

# CI/CD auto-deploys to Vercel staging
# Test thoroughly on staging URL
```

### Step 7: Production Deployment
```bash
# Merge to main
git checkout main
git merge develop
git push origin main

# CI/CD auto-deploys to production
# Monitor Sentry for errors
```

### Step 8: Post-Launch
- Monitor metrics (see Section 11)
- Collect user feedback
- Fix critical bugs immediately
- Plan next iteration

---

## 13. Troubleshooting Guide

### Common Issues & Solutions

**Database Connection Issues**:
```
Error: Can't reach database server
```
Solution:
- Check DATABASE_URL in .env
- Verify PostgreSQL is running
- Check firewall rules
- Verify network connectivity

**JWT Token Issues**:
```
Error: Invalid token
```
Solution:
- Verify JWT_SECRET is set and consistent
- Check token expiration time
- Ensure client sending token in header correctly
- Check for clock drift (server time vs client time)

**OCR Not Working**:
```
Error: Google Cloud Vision API returned 403
```
Solution:
- Verify API key is valid
- Check API is enabled in GCP console
- Verify billing account active
- Check rate limits not exceeded

**Perplexity API Failing**:
```
Error: 401 Unauthorized
```
Solution:
- Verify user's API key is stored correctly
- Check key is decrypted properly
- Test key directly with Perplexity docs
- Fallback to OpenAI if Perplexity down

**Mobile Sync Not Working**:
```
Transactions not appearing on mobile
```
Solution:
- Check WebSocket connection status
- Verify auth token valid on mobile
- Check offline queue (may be queued)
- Force refresh/logout and login
- Check network connectivity

**Build Failing**:
```
Error: Type error: Property 'X' does not exist
```
Solution:
- Run `npm run type-check` locally
- Fix TypeScript errors
- Verify all imports correct
- Check Prisma Client generated (`npx prisma generate`)

**Slow Performance**:
```
Dashboard taking > 5s to load
```
Solution:
- Check database query performance (use `EXPLAIN ANALYZE`)
- Add missing indexes
- Implement pagination
- Add Redis caching
- Optimize images (convert to WebP, compress)
- Check for memory leaks (Chrome DevTools)

---

## 14. Support & Maintenance Plan

### Daily Tasks
- Monitor error rate (Sentry)
- Check uptime (UptimeRobot)
- Review support tickets
- Respond to critical issues

### Weekly Tasks
- Review and merge Dependabot PRs
- Analyze user feedback
- Check performance metrics
- Update roadmap based on feedback

### Monthly Tasks
- Security audit (dependency vulnerabilities)
- Backup restore test
- Review KPIs and adjust strategy
- User survey (optional)
- Release notes preparation

### Quarterly Tasks
- Major dependency updates
- Security penetration testing
- Database optimization review
- User interviews (select users)
- Feature prioritization workshop

---

## 15. Conclusion & Verification

This PRD provides a complete blueprint for building a comprehensive personal finance management platform. To verify completeness:

✅ **User Management**: Registration, authentication, 2FA, biometric, sub-users
✅ **Core Functionality**: Accounts, transactions, categories, budgets, goals
✅ **Advanced Features**: OCR, AI chatbot, investments, vault, calculators
✅ **Integrations**: Bank APIs, Perplexity, email, push notifications
✅ **Multi-Platform**: Web, iOS, Windows, sync across devices
✅ **Security**: Encryption, 2FA, biometric, audit logs, GDPR compliance
✅ **Reporting**: Custom reports, analytics, exports (PDF/Excel/CSV)
✅ **DevOps**: CI/CD, monitoring, backups, deployment strategy
✅ **Testing**: Unit, integration, E2E, performance, security
✅ **Documentation**: User guides, API docs, troubleshooting

### Final Verification Questions

1. **Can a user complete full workflow?**
   - Register → Add account → Add transaction → Create budget → Receive alert → Export report
   - **Answer**: Yes, all steps specified

2. **Is the system secure?**
   - Encryption, authentication, authorization all covered
   - **Answer**: Yes, bank-level security implemented

3. **Will it scale?**
   - Database indexed, caching implemented, pagination used
   - **Answer**: Yes, designed for 10,000+ users

4. **Is it maintainable?**
   - TypeScript for type safety, tests for reliability, monitoring for visibility
   - **Answer**: Yes, best practices followed

5. **Can it be built in 24 weeks?**
   - Phased approach, realistic timelines, achievable milestones
   - **Answer**: Yes, with dedicated development

### Success Confirmation

Upon completing all phases (1-8), you will have:
- A fully functional personal finance management platform
- Web, mobile (iOS), and desktop (Windows) applications
- Complete security implementation (2FA, biometric, encryption)
- AI-powered financial advice
- Automated transaction processing (OCR + bank APIs)
- Comprehensive reporting and analytics
- Multi-device cloud sync
- Production-ready deployment
- Complete test coverage
- Full documentation

**This PRD contains 7,500+ words covering every aspect from architecture to deployment. Follow it systematically, and you will successfully build a professional-grade financial management platform.**


