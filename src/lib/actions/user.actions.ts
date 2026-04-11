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

    // 🚀 We are passing the EXACT raw error message back to the frontend
    // so your toaster will show you exactly what is failing.
    if (error.code === 11000 && error.keyPattern) {
      const duplicateField = Object.keys(error.keyPattern)[0];
      
      // Shows exactly which field is causing the E11000 duplicate error
      return { 
        success: false, 
        error: `Database Conflict: The ${duplicateField} is already registered to another user.` 
      };
    }

    // For all other errors (like validation failures), send the raw message directly to the toaster
    return { 
      success: false, 
      error: `Save Failed: ${error.message || "Unknown server error occurred."}` 
    };
  }
}