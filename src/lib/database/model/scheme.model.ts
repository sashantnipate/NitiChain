import mongoose, { Schema, Document } from 'mongoose';

export interface IScheme extends Document {
  title: string;
  description: string;
  
  schemeType: 'DIRECT_TRANSFER' | 'SUBSIDY' | 'HEALTHCARE' | 'EDUCATION' | 'OTHER';
  targetAudience: string;
  benefitPerCitizen: string;
  requiredDocuments: string; 
  
  totalBudget: string;
  creatorOrgId: string; 
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';

  contractAddress: string; 
  nitiCoinAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

const SchemeSchema = new Schema({
  creatorOrgId: { type: String, required: true },
  
  title: { type: String, required: true },
  description: { type: String, required: true },
  coverImageUrl: { type: String }, 
  schemeType: { 
    type: String, 
    enum: ['DIRECT_TRANSFER', 'SUBSIDY', 'HEALTHCARE', 'EDUCATION', 'OTHER'], 
    required: true 
  },

  targetAudience: { type: String, required: true }, 
  requiredDocuments: { type: String, required: true }, 
  
  benefitPerCitizen: { type: String, required: true },
  totalBudget: { type: String, required: true },
  
  status: { 
    type: String, 
    enum: ['DRAFT', 'PUBLISHED', 'CLOSED'], 
    default: 'DRAFT' 
  },
  contractAddress: { type: String }, 
  nitiCoinAddress: { type: String },
}, { timestamps: true });

const Scheme = mongoose.models.Scheme || mongoose.model<IScheme>('Scheme', SchemeSchema);

export default Scheme;