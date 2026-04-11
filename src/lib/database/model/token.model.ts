import mongoose, { Schema } from 'mongoose';

const TokenSchema = new Schema({
  schemeId: { type: Schema.Types.ObjectId, ref: 'Scheme', required: true },
  tokenSymbol: { type: String, required: true, unique: true }, // e.g., "LADKI"
  
  // Supply Tracking
  maxSupply: { type: Number, required: true }, // The total Budget
  totalSupplyMinted: { type: Number, default: 0 }, // How much is currently held by citizens
  
}, { timestamps: true });

export default mongoose.models.Token || mongoose.model('Token', TokenSchema);