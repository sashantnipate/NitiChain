"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "../database/mongoose";
import ApplicationForm from "../database/model/applicationForm.model";

export async function saveApplicationForm(schemeId: string, textFields: string[], documentFields: string[]) {
  try {
    await connectToDatabase();
    
    // Upsert: Create if it doesn't exist, update if it does
    const form = await ApplicationForm.findOneAndUpdate(
      { schemeId },
      { textFields, documentFields },
      { upsert: true, new: true }
    );

    revalidatePath(`/admin/schemes/${schemeId}/edit`);
    return { success: true, form: JSON.parse(JSON.stringify(form)) };
  } catch (error: any) {
    console.error("Form Save Error:", error);
    return { success: false, error: error.message };
  }
}

export async function getApplicationForm(schemeId: string) {
  try {
    await connectToDatabase();
    const form = await ApplicationForm.findOne({ schemeId }).lean();
    return form ? JSON.parse(JSON.stringify(form)) : null;
  } catch (error) {
    return null;
  }
}