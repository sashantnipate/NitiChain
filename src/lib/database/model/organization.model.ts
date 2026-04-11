import mongoose, { Schema } from 'mongoose';

const OrganizationSchema = new Schema({
  clerkOrgId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  
  totalBudgetAllocated: { type: Number, default: 0 },
  totalCitizensServed: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.models.Organization || mongoose.model('Organization', OrganizationSchema);