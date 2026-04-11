'use server';
import { revalidatePath } from "next/cache";
import User from "../database/model/user.model";
import { connectToDatabase } from "../database/mongoose";
export async function checkUserRegistration(clerkId: string) {
  await connectToDatabase();
  const userExists = await User.findOne({ clerkId });
  
  if (!userExists) {
    return { registered: false };
  }
  return { registered: true };
}

export async function completeOnboarding(params: {
  clerkId: string;
  walletAddress: string;
  fullName: string;
  aadhaarNumber: string; // Plain string now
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
        coordinates: [params.lng, params.lat],
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    if (error.code === 11000) {
      return { success: false, error: "Aadhaar or Wallet already registered." };
    }
    return { success: false, error: "Registration failed." };
  }
}