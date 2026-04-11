import mongoose, { Schema, Document } from 'mongoose';

export interface IAgent extends Document {
  name: string;
  category: string; // e.g., 'LPG_VENDOR', 'RATION_SHOP', 'HOSPITAL'
  walletAddress: string; 
  schemeId: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
}

const AgentSchema = new Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  walletAddress: { type: String, required: true },
  schemeId: { type: Schema.Types.ObjectId, ref: 'Scheme', required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Prevent an admin from accidentally adding the same wallet twice to the same scheme
AgentSchema.index({ schemeId: 1, walletAddress: 1 }, { unique: true });

export default mongoose.models.Agent || mongoose.model<IAgent>('Agent', AgentSchema);