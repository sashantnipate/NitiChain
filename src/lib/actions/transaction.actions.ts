"use server";

import crypto from "crypto";
import { connectToDatabase } from "../database/mongoose";
import Transaction from "../database/model/transaction.model";
import WalletBalance from "../database/model/walletBalance.model";
import Token from "../database/model/token.model";
import Scheme from "../database/model/scheme.model";
import User from "../database/model/user.model";
import Organization from "../database/model/organization.model";

export async function recordSecureTransaction(data: any, retries = 3): Promise<any> {
  try {
    await connectToDatabase();

    const [scheme, user] = await Promise.all([
      Scheme.findById(data.schemeId),
      User.findOne({ clerkId: data.citizenClerkId })
    ]);

    if (!scheme || !user) throw new Error("Scheme or Citizen not found.");

    // 1. GET PREVIOUS BLOCK HASH
    const lastTx = await Transaction.findOne().sort({ createdAt: -1 });
    const prevHash = lastTx ? lastTx.internalCurrentHash : "0".repeat(64);

    // 2. CALCULATE CURRENT HASH
    const payload = `${data.citizenClerkId}-${data.walletAddress}-${data.amountClaimed}-${data.tokenSymbol}-${data.transactionHash}`;
    const secret = process.env.INTERNAL_LEDGER_SECRET || "niti_secret_key";
    const currentHash = crypto.createHmac("sha256", secret).update(prevHash + payload).digest("hex");

    // 3. CREATE THE TRANSACTION BLOCK
    const newTx = await Transaction.create({
      citizenClerkId: data.citizenClerkId,
      schemeId: data.schemeId,
      walletAddress: data.walletAddress,
      transactionHash: data.transactionHash,
      amountClaimed: Number(data.amountClaimed),
      tokenSymbol: data.tokenSymbol,
      periodId: data.periodId,
      status: "SUCCESS",
      internalPrevHash: prevHash,
      internalCurrentHash: currentHash
    });

    // 4. UPDATE WALLET BALANCE (Who owns the most)
    await WalletBalance.findOneAndUpdate(
      { walletAddress: data.walletAddress, tokenSymbol: data.tokenSymbol },
      { 
        $set: { citizenId: user._id, lastUpdatedTxHash: data.transactionHash },
        $inc: { balance: Number(data.amountClaimed) } 
      },
      { upsert: true }
    );

    // 5. UPDATE TOKEN TOTALS
    await Token.findOneAndUpdate(
      { schemeId: data.schemeId, tokenSymbol: data.tokenSymbol },
      { 
        $set: { maxSupply: Number(scheme.totalBudget) }, 
        $inc: { totalSupplyMinted: Number(data.amountClaimed) } 
      },
      { upsert: true }
    );

    // 6. UPDATE ORG STATS
    await Organization.findOneAndUpdate(
      { clerkOrgId: scheme.creatorOrgId },
      { 
        $set: { name: "Gov Department" }, 
        $inc: { totalCitizensServed: 1 } 
      },
      { upsert: true }
    );

    return JSON.parse(JSON.stringify(newTx));

  } catch (error: any) {
    // RACE CONDITION RETRY LOGIC
    if (error.code === 11000 && error.keyPattern?.internalPrevHash && retries > 0) {
      console.warn(`Hash collision! Retrying... (${retries} left)`);
      await new Promise(resolve => setTimeout(resolve, 50));
      return recordSecureTransaction(data, retries - 1);
    }
    throw new Error(error.message);
  }
}