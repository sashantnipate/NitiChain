# 🔗 NitiChain — Blockchain-Powered Government Welfare System

> **Problem Statement:** Fraud Detection in Government Welfare & Subsidy Distribution  
> **Event:** MIT Alandi Hackathon 2026 | Team: PCCOE

---

## 📌 Overview

**NitiChain** is a decentralized welfare distribution platform that solves the critical problem of **fraud in government subsidy schemes**. It leverages **blockchain smart contracts**, **on-chain identity verification**, and a **tamper-proof internal ledger** to ensure that welfare benefits reach only verified, eligible citizens — eliminating duplicate claims, ghost beneficiaries, and fund leakage.

Every subsidy claim is executed as an **Ethereum smart contract transaction** on the **Sepolia testnet**, making each record publicly auditable, immutable, and cryptographically secure.

---

## 🚨 Problem Statement — Fraud Detection

Traditional government welfare systems suffer from:

| Fraud Vector | Problem |
|---|---|
| **Duplicate Claims** | Same beneficiary claims benefit multiple times |
| **Ghost Beneficiaries** | Non-existent or deceased persons receive funds |
| **Agent Collusion** | Middlemen divert funds before reaching citizens |
| **Tampered Records** | Centralized DBs can be silently edited |
| **No Audit Trail** | Transfers are untraceable after disbursement |

### ✅ How NitiChain Solves This

- 🔐 **On-Chain Identity Binding** — Every citizen's Aadhaar (Government ID) is linked to their Ethereum wallet address via a smart contract. Claims are rejected if the wallet doesn't match.
- 📅 **Period-Locked Claims** — Smart contracts enforce **one claim per wallet per month** (`monthlyClaims` mapping). Attempting to claim twice in the same period reverts the transaction.
- 🔗 **Internal Hash-Chain Ledger** — Every transaction record in MongoDB is chained using `SHA-256 HMAC`, replicating blockchain-style immutability at the database layer. Any tampering breaks the chain.
- 🕵️ **Agent Verification System** — Only whitelisted agents (LPG vendors, ration shops, hospitals) with registered wallets can participate in scheme delivery.
- 📊 **Real-Time Audit Ledger** — All on-chain and off-chain transactions are logged with the EVM transaction hash, making every claim fully traceable.
- 🌐 **Transparent Smart Contracts** — Contracts are deployed publicly on the Ethereum Sepolia testnet; anyone can verify scheme logic and fund flows.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Next.js Frontend                   │
│  (Citizen Portal · Subsidy Browser · Ledger View)   │
└────────────────────┬────────────────────────────────┘
                     │  Server Actions (RSC)
         ┌───────────▼───────────┐
         │   MongoDB (Mongoose)  │  ← Internal Hash-Chain Ledger
         │  Users · Schemes ·    │     (SHA-256, tamper-evident)
         │  Transactions · Agents│
         └───────────────────────┘
                     │  ethers.js
         ┌───────────▼───────────┐
         │  Ethereum Sepolia EVM │
         │  SchemeFactory.sol    │  ← Deploys per-scheme contracts
         │  WelfareToken.sol     │  ← ERC-20 benefit tokens
         └───────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript |
| **Styling** | Tailwind CSS v4, ShadCN UI |
| **Auth** | Clerk (Web3 wallet + email sign-in) |
| **Database** | MongoDB Atlas via Mongoose |
| **Blockchain** | Ethereum Sepolia Testnet |
| **Smart Contracts** | Solidity (`SchemeFactory`, `WelfareToken`) |
| **Web3 Client** | ethers.js v6 |
| **Wallet** | MetaMask |
| **Charts** | Recharts |
| **Notifications** | Sonner (toast system) |

---

## 📂 Project Structure

```
NitiChain/
├── src/
│   ├── app/
│   │   ├── (citizen)/              # Citizen-facing routes
│   │   │   ├── page.tsx            # Dashboard
│   │   │   ├── subsidies/          # Browse & claim welfare schemes
│   │   │   ├── agents/             # View registered agents for schemes
│   │   │   ├── ledger/             # Transaction history & audit trail
│   │   │   ├── projects/           # Ongoing government projects
│   │   │   └── data/               # Data analytics view
│   │   ├── onboarding/             # Citizen KYC registration (wallet + Aadhaar + GPS)
│   │   ├── sign-in/                # Clerk sign-in page
│   │   ├── sign-up/                # Clerk sign-up page
│   │   └── private/                # Admin / Government Org portal
│   │
│   ├── components/
│   │   ├── ApplySchemeButton.tsx   # Enrollment in a scheme
│   │   ├── ClaimBenefitButton.tsx  # On-chain benefit claim (MetaMask)
│   │   ├── ClaimCountdown.tsx      # Timer for next claim period
│   │   ├── CitizenAgentTable.tsx   # Agent lookup per scheme
│   │   ├── SchemeFilterList.tsx    # Scheme filtering UI
│   │   ├── TransactionHistoryTable.tsx  # Audit ledger table
│   │   └── layout/                 # Sidebar, Navbar
│   │
│   └── lib/
│       ├── actions/                # Next.js Server Actions
│       │   ├── user.actions.ts     # Onboarding, profile
│       │   ├── transaction.actions.ts  # Secure hash-chained tx recording
│       │   ├── enrollment.actions.ts   # Scheme enrollment
│       │   ├── agent.actions.ts    # Agent management
│       │   └── form.actions.ts     # Application form submissions
│       ├── database/
│       │   ├── mongoose.ts         # DB connection
│       │   └── model/
│       │       ├── user.model.ts
│       │       ├── scheme.model.ts
│       │       ├── transaction.model.ts  # Hash-chain fields
│       │       ├── enrollment.model.ts
│       │       ├── agent.model.ts
│       │       ├── token.model.ts
│       │       ├── walletBalance.model.ts
│       │       ├── organization.model.ts
│       │       └── applicationForm.model.ts
│       └── abis/
│           ├── SchemeFactory.json  # Smart contract ABI
│           └── WelfareToken.json   # ERC-20 token ABI
```

---

## 🔑 Key Features

### 🧑‍💼 Citizen Portal
- **KYC Onboarding** — Register with Full Name, Gender, Aadhaar (12-digit), MetaMask wallet address, and GPS-pinned residential address.
- **Scheme Browser** — Filter and browse government welfare schemes by type (Direct Transfer, Subsidy, Healthcare, Education).
- **One-Click Claim** — Trigger a MetaMask transaction to claim welfare tokens directly from the scheme's smart contract.
- **Claim Cooldown** — Smart contract enforces monthly cooldown; the UI shows a live countdown to the next available period.
- **Transaction Ledger** — Full personal audit trail with EVM hashes, amounts, and timestamps.

### 🏛️ Government Organization Portal
- Create & publish welfare schemes with on-chain contract addresses.
- Set target audience, budget, benefit amount per citizen, and required documents.
- Manage scheme agents (vendors, shops) and their wallet allowlists.
- Track total citizens served and token supply consumed.

### 🔗 Fraud Prevention Engine
- **HMAC SHA-256 Hash Chain** — Each transaction record stores `internalPrevHash` and `internalCurrentHash`, forming a linked chain identical in concept to a blockchain. A DB index with unique constraint on `internalPrevHash` prevents race conditions and double-recording.
- **Smart Contract Guards** — `claimBenefit()` checks: (1) wallet is verified, (2) period not already claimed, (3) contract has sufficient token balance.
- **Agent Allowlisting** — Only registered agents (unique composite index on `schemeId + walletAddress`) can interact with specific schemes.

---

## ⚙️ Smart Contracts

Deployed on **Ethereum Sepolia Testnet**.

| Contract | Description |
|---|---|
| `SchemeFactory` | Factory contract that deploys a new `WelfareToken` contract per scheme |
| `WelfareToken` | ERC-20 token with built-in `claimBenefit()` function enforcing per-period, per-identity claim limits |

Key smart contract functions:
```solidity
// Claim benefit for current period
function claimBenefit(uint256 periodId) public

// Check if an identity already claimed in a period
function monthlyClaims(string aadhaarNumber, uint256 periodId) view returns (bool)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MetaMask browser extension
- MongoDB Atlas cluster
- Clerk account
- Sepolia testnet ETH (from a faucet)

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd NitiChain

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in the values below

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# MongoDB
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/nitichain

# Internal Ledger Security (for HMAC hash chain)
INTERNAL_LEDGER_SECRET=your_secret_key_here
```

---

## 📊 Data Models

| Model | Key Fields |
|---|---|
| `User` | `clerkId`, `walletAddress`, `aadhaarNumber`, `gender`, `lat`, `lng` |
| `Scheme` | `title`, `schemeType`, `benefitPerCitizen`, `totalBudget`, `contractAddress`, `status` |
| `Transaction` | `transactionHash`, `amountClaimed`, `periodId`, `internalPrevHash`, `internalCurrentHash` |
| `Agent` | `name`, `category`, `walletAddress`, `schemeId`, `isActive` |
| `Enrollment` | `citizenId`, `schemeId`, `isVerified`, `enrolledAt` |
| `WalletBalance` | `walletAddress`, `tokenSymbol`, `balance` |
| `Token` | `schemeId`, `tokenSymbol`, `totalSupplyMinted`, `maxSupply` |
| `Organization` | `clerkOrgId`, `name`, `totalCitizensServed` |
| `ApplicationForm` | Citizen application data for schemes requiring manual review |

---

## 🧪 Testing the Claim Flow

1. Register on the platform via `/sign-up` (use Clerk)
2. Complete KYC at `/onboarding` — connect MetaMask and pin your GPS location
3. Browse schemes at `/subsidies`
4. Enroll in an eligible scheme
5. Once verified, click **"Initialize Claim"** → approve the MetaMask transaction
6. View your claim in the **Ledger** tab with the full on-chain hash

> **Note:** Use [Sepolia Faucet](https://sepoliafaucet.com/) to get free testnet ETH for transactions.

---

## 🤝 Team

> **PCCOE — Pimpri Chinchwad College of Engineering**  
> Submitted for MIT Alandi Hackathon 2026

---

## 📄 License

This project is built for academic and hackathon purposes.

---

<div align="center">
  <strong>NitiChain — Making Welfare Fraud-Proof, One Block at a Time. 🔗</strong>
</div>
