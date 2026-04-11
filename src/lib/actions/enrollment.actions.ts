"use server"

import { connectToDatabase } from "../database/mongoose";
import Enrollment from "../database/model/enrollment.model";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function applyForScheme(params: any) {
  try {
    console.log("RECEIVED PARAMS:", params); // 🚀 Check your terminal logs for this!

    const { citizenClerkId, citizenId, schemeId, walletAddress, eligibilityData } = params;

    await connectToDatabase();

    // Force validation: if citizenId is missing, stop here
    if (!citizenId) {
      throw new Error("Critical Error: citizenId is missing from request");
    }

    const newEnrollment = await Enrollment.create({
      citizenClerkId,
      citizenId: new mongoose.Types.ObjectId(citizenId), // 🚀 Explicitly cast to ObjectId
      schemeId: new mongoose.Types.ObjectId(schemeId),
      walletAddress,
      eligibilityData,
      status: 'PENDING',
      isVerifiedOnChain: false
    });

    revalidatePath(`/subsidies/${schemeId}`);
    revalidatePath(`/enrollments/pending`);
    
    return JSON.parse(JSON.stringify(newEnrollment));
  } catch (error: any) {
    console.error("Enrollment Database Error:", error);
    return { error: error.message };
  }
}