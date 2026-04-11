"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "../database/mongoose";
import Agent from "../database/model/agent.model";

export async function registerAgent(params: {
  name: string;
  category: string;
  walletAddress: string;
  schemeId: string;
}) {
  try {
    await connectToDatabase();

    const newAgent = await Agent.create({
      name: params.name,
      category: params.category,
      walletAddress: params.walletAddress,
      schemeId: params.schemeId,
    });

    // Refresh the admin page so the new agent shows up immediately
    revalidatePath(`/admin/schemes/${params.schemeId}`); 
    return { success: true, agent: JSON.parse(JSON.stringify(newAgent)) };

  } catch (error: any) {
    console.error("❌ AGENT REGISTRATION ERROR:", error.message || error);
    
    if (error.code === 11000) {
      return { success: false, error: "This wallet is already registered as an agent for this scheme." };
    }
    
    return { success: false, error: error.message || "Failed to add agent." };
  }
}