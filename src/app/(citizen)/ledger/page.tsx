import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/database/mongoose";
import Transaction from "@/lib/database/model/transaction.model";
import Scheme from "@/lib/database/model/scheme.model";
import TransactionHistoryTable from "@/components/TransactionHistoryTable";
import { Database } from "lucide-react";

export default async function CitizenLedgerPage() {
  const { userId } = await auth();
  if (!userId) return null;

  await connectToDatabase();

  // 1. Fetch transactions, newest first, and populate scheme title/type
  const transactions = await Transaction.find({ citizenClerkId: userId })
    .populate({ 
      path: "schemeId", 
      model: Scheme, 
      select: "title schemeType" 
    })
    .sort({ createdAt: -1 })
    .lean();

  // 2. Safely stringify MongoDB ObjectIds so they can cross to the Client Component
  const serializedTransactions = JSON.parse(JSON.stringify(transactions));

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6 md:p-8">
      {/* Page Header */}
      <div className="flex items-center gap-3 border-b pb-6">
        <div className="bg-emerald-100 p-3 rounded-xl border border-emerald-200">
          <Database className="h-6 w-6 text-emerald-700" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Personal Ledger</h1>
          <p className="text-muted-foreground">Your immutable cryptographic history of all received subsidies.</p>
        </div>
      </div>

      {/* Render the Table with the safe fallback prop */}
      <TransactionHistoryTable transactions={serializedTransactions} />
    </div>
  );
}