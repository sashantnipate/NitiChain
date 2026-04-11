import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  clerkId: string;           
  walletAddress: string;    
  fullName: string;
  aadhaarNumber: string;       
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  
  displayAddress: string;    
  location: {
    type: 'Point';
    coordinates: [number, number]; 
  };

  role: 'CITIZEN' | 'ORG_ADMIN'; 
  isVerified: boolean;       
  createdAt: Date;
}

const UserSchema = new Schema({
  clerkId: { type: String, required: true, unique: true },
  walletAddress: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  aadhaarNumber: { type: String, required: true, unique: true },
  gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'], required: true },
  
  displayAddress: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } 
  },

  role: { type: String, enum: ['CITIZEN', 'ORG_ADMIN'], default: 'CITIZEN' },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

UserSchema.index({ location: "2dsphere" });

const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;