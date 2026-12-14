"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Calendar, Check, MapPin } from "lucide-react";
import Footer from "@/components/knk/Footer";
import { usePageMeta } from "@/hooks/use-page-meta";

function SkinThankYouContent() {
  usePageMeta(
    "Consultation Confirmed | KNK SKKIN — Advanced Aesthetics & Wellness",
    "Thank you for booking your skin & aesthetics consultation with KNK SKKIN in Hazratganj, Lucknow.",
  );

  const searchParams = useSearchParams();
  const [bookingDetails, setBookingDetails] = useState({
    bookingId: searchParams.get("bookingId") || "",
    requestNumber: searchParams.get("requestNumber") || "",
    name: searchParams.get("name") || "",
    service: searchParams.get("service") || "",
    date: searchParams.get("date") || "",
    location: searchParams.get("location") || "",
  });

  useEffect(() => {
    let currentBookingId = searchParams.get("bookingId") || "";
    let currentRequestNum = searchParams.get("requestNumber") || "";

    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("knk_skin_thankyou");
        if (saved) {
          const parsed = JSON.parse(saved);
          currentBookingId = currentBookingId || parsed.bookingId || "";
          currentRequestNum =
            currentRequestNum || parsed.requestNumber || parsed.bookingNumber || "";

          setBookingDetails((prev) => ({
            bookingId: currentBookingId || prev.bookingId,
            requestNumber: currentRequestNum || prev.requestNumber,
            name: prev.name || parsed.name || "",
            service: prev.service || parsed.service || "",
            date: prev.date || parsed.date || "",
            location: prev.location || parsed.location || "",
          }));
        } else if (bookingDetails.name || bookingDetails.service) {
          sessionStorage.setItem("knk_skin_thankyou", JSON.stringify(bookingDetails));
        }
      } catch {
        // ignore storage errors
      }
    }

    if (currentBookingId && !currentRequestNum) {
      fetch(`/api/bookings/${currentBookingId}`)
        .then((res) => res.json())
        .then((data) => {
          const fetchedNum = data?.requestNumber || data?.bookingNumber;
          if (fetchedNum) {
            setBookingDetails((prev) => ({
              ...prev,
              requestNumber: String(fetchedNum),
            }));
          }
        })
        .catch(() => {});
    }

    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", "/skin-aesthetics/thank-you");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const rawNum = bookingDetails.requestNumber || bookingDetails.bookingId || "1";
  const requestNum = String(rawNum).replace(/^#+/, "");
  const name = bookingDetails.name || "Valued Guest";
  const service = bookingDetails.service || "Skin & Facial Aesthetics Consultation";
  const date = bookingDetails.date;
  const location = bookingDetails.location || "KNK SKKIN Hazratganj";

  return (
    <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-[#FAF7F2] px-5 pt-32 pb-20 text-[#241D18] md:pt-36 md:pb-24">
      {/* Subtle warm ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 top-1/4 h-[420px] w-[420px] rounded-full bg-[#C9A24A]/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-1/4 h-[420px] w-[420px] rounded-full bg-[#6B4324]/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
        {/* Luxury Check Badge */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#D4BC88]/80 bg-gradient-to-b from-[#FBF4E8] to-[#EDD9BA] shadow-[0_10px_32px_rgba(156,122,46,0.22)]">
          <Check className="h-9 w-9 text-[#6B4324]" strokeWidth={2.2} />
        </div>

        {/* Eyebrow */}
        <div className="mb-3 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#9C7A2E]" />
          <p className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.34em] text-[#9C7A2E]">
            KNK SKKIN · Doctor Consultation Desk
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#9C7A2E]" />
        </div>

        {/* Display Heading */}
        <h1 className="display text-4xl uppercase leading-[0.95] text-[#241D18] sm:text-5xl md:text-6xl">
          Your Consultation <br />
          <span className="text-gold">Is Reserved.</span>
        </h1>

        {/* Divider */}
        <div className="my-5 flex items-center justify-center gap-3">
          <span className="h-[1.5px] w-14 bg-gradient-to-r from-transparent to-[#9C7A2E]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#9C7A2E]" />
          <span className="h-[1.5px] w-14 bg-gradient-to-l from-transparent to-[#9C7A2E]" />
        </div>

        {/* Confirmation Copy */}
        <p className="mx-auto max-w-lg font-sans text-sm leading-relaxed text-[#5C493A] sm:text-[15px]">
          Thank you, <strong className="font-semibold text-[#241D18]">{name}</strong>. Your consultation
          request (<span className="font-semibold text-[#6B4324]">#{requestNum}</span>) has been received
          by our skin specialists. Our team will reach out shortly to confirm your slot.
        </p>

        {/* Summary Card */}
        <div className="mx-auto mt-8 max-w-md space-y-3 rounded-2xl border border-[#DED2C1] bg-white p-5 text-left font-sans text-xs shadow-[0_15px_45px_rgba(83,54,32,0.08)] sm:p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#EEE4D6] pb-3">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[#847568]">
              Area of Concern
            </span>
            <span className="font-display text-base font-medium tracking-wide text-[#241D18] text-right">
              {service}
            </span>
          </div>

          {date && (
            <div className="flex items-center justify-between gap-4 border-b border-[#EEE4D6] pb-3">
              <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#847568]">
                <Calendar className="h-3.5 w-3.5 text-[#9C7A2E]" />
                Request Date
              </span>
              <span className="font-semibold text-[#241D18]">{date}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 border-b border-[#EEE4D6] pb-3">
            <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#847568]">
              <MapPin className="h-3.5 w-3.5 text-[#9C7A2E]" />
              Clinic Location
            </span>
            <span className="font-semibold text-[#241D18] text-right">{location}</span>
          </div>

          <div className="flex items-center justify-between gap-4 pt-0.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[#847568]">
              Status
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Pending Doctor Confirmation
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-9 flex items-center justify-center">
          <Link
            href="/skin-aesthetics"
            className="group inline-flex items-center justify-center gap-2.5 whitespace-nowrap bg-gold-gradient px-8 py-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#6B4324] shadow-[0_8px_24px_rgba(156,122,46,0.28)] transition-all duration-300 hover:opacity-95"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span>Back to Skin Aesthetics</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function SkinAestheticsThankYouPage() {
  return (
    <>
      <main>
        <Suspense
          fallback={
            <div className="flex min-h-[80vh] items-center justify-center bg-[#FAF7F2] font-sans text-xs uppercase tracking-[0.2em] text-[#9C7A2E]">
              Loading consultation confirmation...
            </div>
          }
        >
          <SkinThankYouContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
