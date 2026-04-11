'use server';

import { revalidatePath } from "next/cache";
import User from "../database/model/user.model";
import { connectToDatabase } from "../database/mongoose";

export async function checkUserRegistration(clerkId: string) {
  try {
    await connectToDatabase();
    // Using lean() is slightly faster for read-only checks
    const userExists = await User.findOne({ clerkId }).select('_id').lean();
    
    return { registered: !!userExists };
  } catch (error) {
    console.error("Error checking user registration:", error);
    // Graceful fallback if the DB connection fails
    return { registered: false, error: "Failed to connect to database." };
  }
}

export async function completeOnboarding(params: {
  clerkId: string;
  walletAddress: string;
  fullName: string;
  aadhaarNumber: string; 
  gender: string;
  displayAddress: string;
  lat: number;
  lng: number;
}) {
  try {
    await connectToDatabase();

    const newUser = await User.create({
      clerkId: params.clerkId,
      walletAddress: params.walletAddress,
      fullName: params.fullName,
      gender: params.gender,
      aadhaarNumber: params.aadhaarNumber, 
      displayAddress: params.displayAddress,
      location: {
        type: "Point",
        coordinates: [params.lng, params.lat], // MongoDB expects [longitude, latitude]
      },
    });

    revalidatePath("/");
    return { success: true };

  } catch (error: any) {
    console.error("Onboarding Error:", error);

    // Smarter duplicate key handling
    if (error.code === 11000 && error.keyPattern) {
      // Find out exactly which unique constraint failed
      const duplicateField = Object.keys(error.keyPattern)[0];
      
      let errorMessage = "This account is already registered.";
      if (duplicateField === 'aadhaarNumber') errorMessage = "This Aadhaar number is already registered.";
      if (duplicateField === 'walletAddress') errorMessage = "This Wallet Address is already connected.";
      if (duplicateField === 'clerkId') errorMessage = "This user profile is already fully onboarded.";

      return { success: false, error: errorMessage };
    }

    return { success: false, error: "Registration failed due to an unexpected error." };
  }
}