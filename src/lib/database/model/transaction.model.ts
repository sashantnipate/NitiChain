import mongoose, { Schema, Document } from 'mongoose';

export interface ITransaction extends Document {
  citizenClerkId: string;
  schemeId: mongoose.Types.ObjectId;
  walletAddress: string;
  transactionHash: string; // EVM Hash
  amountClaimed: number;   
  tokenSymbol: string;
  periodId: number;
  status: 'SUCCESS' | 'FAILED';
  
  // 🔐 Internal Blockchain Fields
  internalPrevHash: string;
  internalCurrentHash: string;
  
  createdAt: Date;
}

const TransactionSchema = new Schema({
  citizenClerkId: { type: String, required: true },
  schemeId: { type: Schema.Types.ObjectId, ref: 'Scheme', required: true },
  walletAddress: { type: String, required: true },
  transactionHash: { type: String, required: true, unique: true },
  amountClaimed: { type: Number, required: true },
  tokenSymbol: { type: String, required: true },
  periodId: { type: Number, required: true },
  status: { type: String, enum: ['SUCCESS', 'FAILED'], default: 'SUCCESS' },

  internalPrevHash: { type: String, required: true },
  internalCurrentHash: { type: String, required: true, unique: true },
}, { timestamps: true });

// 🚀 CRITICAL INDEXES
TransactionSchema.index({ createdAt: -1 }); // Fast loading of latest block
TransactionSchema.index({ internalPrevHash: 1 }, { unique: true }); // Prevents Race Conditions!

const Transaction = mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
export default Transaction;