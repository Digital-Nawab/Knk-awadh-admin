import SkinCreativeClient from "@/components/knk/SkinCreativeClient";
import SkinCreativeModel from "@/models/SkinCreativeModel";

export const dynamic = "force-dynamic";

export default async function AestheticTreatmentsPage() {
  let creatives = [];
  try {
    creatives = await SkinCreativeModel.getActive();
  } catch (error) {
    console.error("Failed to fetch aesthetic treatments on server:", error);
    creatives = [];
  }

  return <SkinCreativeClient initialCreatives={creatives} />;
}
