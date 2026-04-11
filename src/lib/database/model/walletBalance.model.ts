// src/lib/database/models/walletBalance.model.ts
import mongoose, { Schema } from 'mongoose';

const WalletBalanceSchema = new Schema({
  citizenId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  walletAddress: { type: String, required: true },
  tokenSymbol: { type: String, required: true },
  
  balance: { type: Number, default: 0 },
  
  lastUpdatedTxHash: { type: String } // Points to the last transaction that changed this
}, { timestamps: true });

// 🚀 Index to instantly answer "Who owns the most?"
WalletBalanceSchema.index({ tokenSymbol: 1, balance: -1 });

export default mongoose.models.WalletBalance || mongoose.model('WalletBalance', WalletBalanceSchema);