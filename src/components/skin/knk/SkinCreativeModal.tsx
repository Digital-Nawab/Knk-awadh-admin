"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export const AREAS_OF_CONCERN = [
  "Skin & Facial Aesthetics",
  "Injectables & Fillers",
  "Hair & Scalp",
  "Body Contouring",
  "Wellness & Longevity",
  "Not Sure, I'd Like Guidance",
] as const;

const consultationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .regex(/^[a-zA-Z\s]+$/, "Please enter alphabets only (no numbers or special characters)."),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      const validFormat = !/\D/.test(val.replace(/^\+/, ""));
      return validFormat && digits.length >= 10 && digits.length <= 13;
    }, "Please enter a valid phone number (10 to 13 digits)."),
  areaOfConcern: z.enum(AREAS_OF_CONCERN, {
    required_error: "Please select an area of concern.",
  }),
  notes: z.string().trim().max(600, "Please keep this under 600 characters.").optional(),
});

type ConsultationValues = z.infer<typeof consultationSchema>;

interface SkinCreativeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCreativeLabel?: string;
}

export default function SkinCreativeModal({
  open,
  onOpenChange,
  selectedCreativeLabel,
}: SkinCreativeModalProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [formStartedAt, setFormStartedAt] = useState<number>(() => Date.now());

  const form = useForm<ConsultationValues>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      areaOfConcern: undefined,
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      setSubmitError("");
      setSubmitSuccess("");
      setFormStartedAt(Date.now());
    }
  }, [open]);

  const onSubmit = async (values: ConsultationValues) => {
    setSubmitting(true);
    setSubmitError("");
    setSubmitSuccess("");

    try {
      const baseMessage = values.notes
        ? `${values.notes} (Concern: ${values.areaOfConcern})`
        : `Skin consultation for ${values.areaOfConcern}`;
      const message = selectedCreativeLabel
        ? `${baseMessage} [Creative: ${selectedCreativeLabel}]`
        : baseMessage;

      const consultationDate = new Date().toISOString().split("T")[0];
      const branchLocation = "KNK SKKIN Hazratganj";

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.fullName,
          phone: values.phone,
          service: values.areaOfConcern,
          service_or_course: values.areaOfConcern,
          form_type: "skin_consultation",
          branch_location: branchLocation,
          message,
          date: consultationDate,
          form_started_at: formStartedAt,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg = data?.error || "Unable to submit your consultation request. Please try again.";
        setSubmitError(errMsg);
        toast({
          variant: "destructive",
          title: "Submission Error",
          description: errMsg,
        });
        return;
      }

      const bookingId = data?.bookingId ? String(data.bookingId) : "";
      const requestNumber = data?.requestNumber ? String(data.requestNumber) : "";

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(
            "knk_skin_thankyou",
            JSON.stringify({
              bookingId,
              requestNumber,
              name: values.fullName,
              service: values.areaOfConcern,
              date: consultationDate,
              location: branchLocation,
            })
          );
        } catch {}
      }

      const successMsg = `Thank you, ${values.fullName}! Your consultation for "${values.areaOfConcern}" has been registered.`;
      setSubmitSuccess(successMsg);
      form.reset({ fullName: "", phone: "", areaOfConcern: undefined, notes: "" });
      onOpenChange(false);
      router.push(
        `/skin-aesthetics/thank-you?requestNumber=${encodeURIComponent(requestNumber)}&bookingId=${encodeURIComponent(bookingId)}`
      );
    } catch {
      const errMsg = "Network error while submitting your request. Please check your connection and try again.";
      setSubmitError(errMsg);
      toast({
        variant: "destructive",
        title: "Network Error",
        description: errMsg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-none border border-[#D4BC88]/30 bg-[#533620] p-6 text-[#FAF7F2] shadow-2xl sm:p-9 [&>button]:text-[#FAF7F2]/80 [&>button]:hover:text-[#FAF7F2]">
        <DialogHeader className="text-left space-y-1.5">
          <p className="font-sans text-[10px] sm:text-xs uppercase tracking-[0.26em] text-[#FAF7F2]/55">
            Tell us a little about you
          </p>
          <DialogTitle className="font-display text-2xl sm:text-3xl font-normal uppercase tracking-wide text-[#FAF7F2]">
            Book A <span className="text-gold">Consultation</span>
          </DialogTitle>
          <DialogDescription className="font-sans text-xs sm:text-sm text-[#FAF7F2]/70 leading-relaxed">
            Meet with our specialist doctors for a personal consultation designed around you.
          </DialogDescription>
        </DialogHeader>

        {submitSuccess && (
          <div className="flex items-start gap-2.5 border border-emerald-400/35 bg-emerald-950/50 p-3.5 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{submitSuccess}</span>
          </div>
        )}

        {submitError && (
          <div className="flex items-start gap-2.5 border border-rose-400/40 bg-rose-950/50 p-3.5 text-xs text-rose-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{submitError}</span>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-2 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-sans text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/70">
                      Full Name <span className="text-[#EAD9AE]">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your full name"
                        className="rounded-sm border-[#FAF7F2]/20 bg-[#FAF7F2]/[0.03] text-[#FAF7F2] placeholder:text-[#FAF7F2]/40 focus-visible:ring-[#D4BC88]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-rose-300 text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-sans text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/70">
                      Phone Number <span className="text-[#EAD9AE]">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="Enter your phone number"
                        className="rounded-sm border-[#FAF7F2]/20 bg-[#FAF7F2]/[0.03] text-[#FAF7F2] placeholder:text-[#FAF7F2]/40 focus-visible:ring-[#D4BC88]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-rose-300 text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="areaOfConcern"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-sans text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/70">
                    Area of Concern <span className="text-[#EAD9AE]">*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="rounded-sm border-[#FAF7F2]/20 bg-[#FAF7F2]/[0.03] text-[#FAF7F2] data-[placeholder]:text-[#FAF7F2]/60 focus:ring-[#D4BC88]">
                        <SelectValue placeholder="Select a treatment area" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="z-[80] border-[#D4BC88]/40 bg-[#FAF7F2] text-[#241D18]">
                      {AREAS_OF_CONCERN.map((area) => (
                        <SelectItem
                          key={area}
                          value={area}
                          className="cursor-pointer focus:bg-[#EAD9AE]/40 focus:text-[#241D18]"
                        >
                          {area}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-rose-300 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-sans text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/70">
                    Anything specific you&rsquo;d like us to know? (Optional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about your concerns, goals or anything you'd like our doctors to know."
                      className="min-h-[100px] rounded-sm border-[#FAF7F2]/20 bg-[#FAF7F2]/[0.03] text-[#FAF7F2] placeholder:text-[#FAF7F2]/40 focus-visible:ring-[#D4BC88]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-rose-300 text-xs" />
                </FormItem>
              )}
            />

            <div className="pt-1">
              <Button
                type="submit"
                disabled={submitting}
                className="group h-auto w-full sm:w-auto rounded-none bg-gold-gradient px-8 py-4 font-sans text-xs uppercase tracking-[0.22em] font-semibold text-[#6B4324] hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Request...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-3">
                    Request Your Consultation
                    <span className="transition-transform duration-500 ease-lux group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                )}
              </Button>
            </div>

            <p className="text-xs leading-relaxed text-[#FAF7F2]/45">
              We respect your privacy. Your details are never shared.
            </p>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
