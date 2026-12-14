"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import Footer from "@/components/knk/Footer";
import { Magnetic, Reveal } from "@/components/knk/Reveal";
import SkinCreativeModal from "@/components/knk/SkinCreativeModal";
import { usePageMeta } from "@/hooks/use-page-meta";

export interface SkinCreativeItem {
  id: number;
  title: string;
  altText: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

interface SkinCreativeClientProps {
  initialCreatives: SkinCreativeItem[];
}

export default function SkinCreativeClient({ initialCreatives = [] }: SkinCreativeClientProps) {
  usePageMeta(
    "Aesthetic Treatments | KNK SKKIN — Advanced Aesthetics & Wellness",
    "Explore KNK SKKIN aesthetic treatments, treatment highlights, and clinical aesthetic offers in vertical format. Book your personal doctor consultation today.",
  );

  const [creatives, setCreatives] = useState<SkinCreativeItem[]>(
    Array.isArray(initialCreatives) ? initialCreatives : []
  );
  const [loading, setLoading] = useState(initialCreatives.length === 0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCreativeLabel, setSelectedCreativeLabel] = useState<string | undefined>(undefined);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/skin-creative?activeOnly=true", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load creatives");
        return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.creatives) && isMounted) {
          setCreatives(data.creatives);
        }
      })
      .catch(() => {
        // Keep server-fetched creatives
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === "#book-consultation") {
        setSelectedCreativeLabel(undefined);
        setModalOpen(true);
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const openConsultation = (creative?: SkinCreativeItem) => {
    setSelectedCreativeLabel(creative ? creative.altText || creative.title : undefined);
    setModalOpen(true);
  };

  const activeCreatives = creatives.filter((item) => item.isActive);

  return (
    <>
      <main className="min-h-screen bg-[#FAF7F2] text-[#241D18]">
        {/* Editorial Hero / Header Section */}
        <section className="relative border-b border-[#E6DECE] bg-gradient-to-b from-[#F4EEE1]/70 via-[#FAF7F2] to-[#FAF7F2] pt-28 pb-10 md:pt-32 md:pb-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {/* Breadcrumb / Context Nav */}
            <div className="mb-4 flex flex-wrap items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-[#6B4324]/70">
              <Link href="/skin-aesthetics" className="hover:text-[#9C7A2E] transition-colors">
                Skin Aesthetics
              </Link>
              <span>/</span>
              <span className="text-[#9C7A2E] font-semibold">Aesthetic Treatments</span>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <Reveal>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D4BC88]/60 bg-white/80 px-4 py-1.5 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 text-[#9C7A2E]" />
                    <span className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6B4324]">
                      KNK SKKIN Curated Highlights
                    </span>
                  </div>
                </Reveal>

                <Reveal delay={0.05}>
                  <h1 className="display mt-4 text-4xl uppercase leading-[0.95] text-[#241D18] sm:text-5xl lg:text-6xl">
                    Aesthetic <span className="text-gold">Treatments</span>
                  </h1>
                </Reveal>

                <Reveal delay={0.1}>
                  <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-[#5C493A]">
                    Explore our latest doctor-led dermatology highlights, seasonal aesthetic campaigns,
                    and clinical skin care spotlights in Hazratganj, Lucknow.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={0.15}>
                <Magnetic className="inline-block">
                  <button
                    type="button"
                    onClick={() => openConsultation()}
                    className="group inline-flex items-center gap-4 bg-gold-gradient px-7 py-4 font-sans text-xs font-semibold uppercase tracking-[0.22em] text-[#6B4324] shadow-[0_10px_28px_rgba(135,116,67,0.28)] transition-all duration-300 hover:opacity-95 hover:shadow-[0_14px_34px_rgba(135,116,67,0.38)] cursor-pointer"
                  >
                    Book A Consultation
                    <span className="transition-transform duration-500 ease-lux group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                </Magnetic>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 9:16 Creatives Responsive Grid */}
        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16">
          {loading ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 sm:gap-10">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="mx-auto aspect-[9/16] w-full max-w-[320px] animate-pulse rounded-2xl border border-[#E6DECE] bg-[#EFE8DA]"
                />
              ))}
            </div>
          ) : activeCreatives.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 sm:gap-10">
              {activeCreatives.map((creative, idx) => (
                <Reveal key={creative.id} delay={Math.min(idx * 0.05, 0.25)}>
                  <div className="group mx-auto flex w-full max-w-[320px] flex-col">
                    {/* 9:16 Vertical Reel / Story Frame */}
                    <div className="relative overflow-hidden rounded-2xl border-2 border-[#D4BC88]/60 bg-white shadow-[0_12px_36px_rgba(140,110,60,0.14)] transition-all duration-500 ease-lux group-hover:-translate-y-1 group-hover:shadow-[0_20px_45px_rgba(140,110,60,0.24)]">
                      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#EFE8DA]">
                        <img
                          src={creative.imageUrl}
                          alt={creative.altText || creative.title || "KNK SKKIN Promotional Creative"}
                          loading={idx < 3 ? "eager" : "lazy"}
                          className="h-full w-full object-cover transition-transform duration-700 ease-lux group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>

                    {/* Book A Consultation Button under creative */}
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => openConsultation(creative)}
                        className="w-full rounded-md bg-[#877443] px-6 py-3.5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[0_4px_16px_rgba(135,116,67,0.35)] transition-all duration-300 hover:bg-[#736336] hover:shadow-[0_6px_22px_rgba(135,116,67,0.5)] active:scale-[0.99] cursor-pointer"
                      >
                        Book A Consultation
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#D4BC88]/50 bg-white/85 px-6 py-16 text-center shadow-sm">
              <p className="font-display text-2xl sm:text-3xl text-[#241D18]">
                New Aesthetic Treatments Coming Soon
              </p>
              <p className="mt-3 font-sans text-xs sm:text-sm text-[#665a4e] leading-relaxed">
                Our clinical aesthetic highlights are being updated. You can still schedule a private
                doctor consultation right away.
              </p>
              <button
                type="button"
                onClick={() => openConsultation()}
                className="mt-7 inline-flex items-center gap-3 bg-gold-gradient px-8 py-4 font-sans text-xs font-semibold uppercase tracking-[0.22em] text-[#6B4324] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Book A Consultation <span>→</span>
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />

      <SkinCreativeModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        selectedCreativeLabel={selectedCreativeLabel}
      />
    </>
  );
}
