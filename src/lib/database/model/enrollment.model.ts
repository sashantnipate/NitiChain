import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
  citizenClerkId: string;
  // 1. Add direct User reference for easy .populate() in your Admin UI
  citizenId: mongoose.Types.ObjectId; 
  schemeId: mongoose.Types.ObjectId;
  walletAddress: string;
  
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  
  // 2. To store scheme-specific answers (e.g., "Annual Income": "150000")
  eligibilityData?: Record<string, string>; 
  
  uploadedDocuments: string[];
  
  // 3. Tracks if the Admin successfully ran the 'setVerification' smart contract function
  isVerifiedOnChain: boolean; 

  appliedAt: Date;
  reviewedAt?: Date;
}

const EnrollmentSchema = new Schema({
  citizenClerkId: { type: String, required: true },
  citizenId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // 🚀 ADDED
  schemeId: { type: Schema.Types.ObjectId, ref: 'Scheme', required: true },
  walletAddress: { type: String, required: true },
  
  status: { 
    type: String, 
    enum: ['PENDING', 'APPROVED', 'REJECTED'], 
    default: 'PENDING' 
  },
  
  rejectionReason: { type: String },
  
  eligibilityData: { type: Map, of: String }, // 🚀 ADDED (Flexible key-value store)
  
  uploadedDocuments: [{ type: String }], 
  
  isVerifiedOnChain: { type: Boolean, default: false }, // 🚀 ADDED
  
  appliedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date }
}, { timestamps: true });

// Prevent a user from applying to the exact same scheme twice
EnrollmentSchema.index({ citizenClerkId: 1, schemeId: 1 }, { unique: true });

const Enrollment = mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);

export default Enrollment;