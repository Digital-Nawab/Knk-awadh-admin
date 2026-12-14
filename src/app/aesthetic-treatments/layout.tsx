import type { Metadata } from "next";
import ClientProviders from "@/components/skin/ClientProviders";
import "@/styles/skin.css";

export const metadata: Metadata = {
  title: "Aesthetic Treatments | KNK SKKIN — Advanced Aesthetics & Wellness",
  description:
    "Explore curated KNK SKKIN aesthetic treatments, doctor-led dermatology highlights, and book your personal consultation in Hazratganj, Lucknow.",
  authors: [{ name: "KNK SKKIN" }],
  icons: {
    icon: "/skin/favicon.png",
  },
  openGraph: {
    title: "Aesthetic Treatments | KNK SKKIN — Skin, Understood",
    description:
      "Explore curated KNK SKKIN aesthetic treatments and book your personal consultation.",
    type: "website",
  },
};

export default function AestheticTreatmentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="skin-theme">
      <ClientProviders>{children}</ClientProviders>
    </div>
  );
}
