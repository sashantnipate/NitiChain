import Scheme from "@/lib/database/model/scheme.model";
import { connectToDatabase } from "@/lib/database/mongoose";
import SchemeFilterList, { SchemeCardData } from "@/components/SchemeFilterList";

export default async function AvailableSchemesPage() {
  await connectToDatabase();

  // Fetch published schemes and use .lean() to get plain JS objects
  const publishedSchemes = await Scheme.find({ status: "PUBLISHED" })
    .sort({ createdAt: -1 })
    .lean();

  const schemes: SchemeCardData[] = publishedSchemes.map((scheme: any) => ({
    _id: scheme._id.toString(),
    title: scheme.title,
    description: scheme.description,
    coverImageUrl: scheme.coverImageUrl || null,
    schemeType: (scheme.schemeType as SchemeCardData["schemeType"]) || "OTHER",
    targetAudience: scheme.targetAudience,
    // 🚀 FIX: Convert Decimal128 or Number to string for clean rendering
    benefitPerCitizen: String(scheme.benefitPerCitizen || "0"),
  }));

  return <SchemeFilterList schemes={schemes} />;
}