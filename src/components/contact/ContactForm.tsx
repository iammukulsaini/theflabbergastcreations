"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Info,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Send,
  User,
} from "lucide-react";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a bit about your shoot or inquiry (min 10 chars)"),
  consent: z.boolean().refine((val) => val === true, {
    message: "Please agree that your submitted data is collected and stored",
  }),
  website: z.string().optional(),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      consent: false,
      website: "",
    },
  });

  const onSubmit = async (values: ContactValues) => {
    setStatus(null);
    const fullMessage = values.subject
      ? `[Subject: ${values.subject}]\n\n${values.message}`
      : values.message;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone ?? "",
          message: fullMessage,
          consent: values.consent,
          website: values.website ?? "",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || "Unable to send your message right now.",
        });
        return;
      }

      setStatus({
        type: "success",
        text: "Thank you for reaching out! Vishal & team will respond shortly.",
      });
      reset();
    } catch {
      setStatus({
        type: "error",
        text: "Network error. Please try again or reach us directly via phone/email.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {status && (
        <div
          role="status"
          className={`flex items-start gap-3 border px-4 py-3 text-sm ${
            status.type === "success"
              ? "border-[#c1994f] bg-[#efece6] text-[#100f17]"
              : "border-red-400 bg-red-50 text-red-700"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#c1994f]" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      {/* 2x2 Grid with bottom-border-only inputs matching live WordPress form */}
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <div className="relative flex items-center border-b border-[#dfddd7] focus-within:border-[#100f17]">
            <User className="mr-3 h-4 w-4 shrink-0 text-[#7d7d84]" />
            <input
              id="contact-name"
              type="text"
              aria-label="Name"
              {...register("name")}
              placeholder="Name"
              className="w-full bg-transparent py-3 text-sm text-[#100f17] placeholder:text-[#7d7d84] focus:outline-none"
            />
          </div>
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <div className="relative flex items-center border-b border-[#dfddd7] focus-within:border-[#100f17]">
            <Mail className="mr-3 h-4 w-4 shrink-0 text-[#7d7d84]" />
            <input
              id="contact-email"
              type="email"
              aria-label="Email Address"
              {...register("email")}
              placeholder="Email Address"
              className="w-full bg-transparent py-3 text-sm text-[#100f17] placeholder:text-[#7d7d84] focus:outline-none"
            />
          </div>
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="relative flex items-center border-b border-[#dfddd7] focus-within:border-[#100f17]">
            <Phone className="mr-3 h-4 w-4 shrink-0 text-[#7d7d84]" />
            <input
              id="contact-phone"
              type="tel"
              aria-label="Phone"
              {...register("phone")}
              placeholder="Phone"
              className="w-full bg-transparent py-3 text-sm text-[#100f17] placeholder:text-[#7d7d84] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="relative flex items-center border-b border-[#dfddd7] focus-within:border-[#100f17]">
            <Info className="mr-3 h-4 w-4 shrink-0 text-[#7d7d84]" />
            <input
              id="contact-subject"
              type="text"
              aria-label="Subject"
              {...register("subject")}
              placeholder="Subject"
              className="w-full bg-transparent py-3 text-sm text-[#100f17] placeholder:text-[#7d7d84] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Message Field */}
      <div>
        <div className="relative flex items-start border-b border-[#dfddd7] focus-within:border-[#100f17]">
          <Pencil className="mr-3 mt-3.5 h-4 w-4 shrink-0 text-[#7d7d84]" />
          <textarea
            id="contact-message"
            rows={4}
            aria-label="Message"
            {...register("message")}
            placeholder="How can we help you? Feel free to get in touch!"
            className="w-full bg-transparent py-3 text-sm text-[#100f17] placeholder:text-[#7d7d84] focus:outline-none"
          />
        </div>
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* Submit Button + Inline Consent Checkbox */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex shrink-0 items-center justify-center gap-2.5 bg-[#c1994f] px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-[#ab843d] disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Get In Touch</span>
            </>
          )}
        </button>

        <div>
          <label className="flex items-start gap-2.5 text-sm text-[#7d7d84] cursor-pointer">
            <input
              type="checkbox"
              {...register("consent")}
              className="mt-1 h-4 w-4 accent-[#c1994f]"
            />
            <span>
              I agree that my submitted data is{" "}
              <span className="underline text-[#100f17]">
                collected and stored
              </span>
              .
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1 text-xs text-red-600">
              {errors.consent.message}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
