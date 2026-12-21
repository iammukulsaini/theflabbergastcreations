"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Mail, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({ callbackUrl = "/admin" }: { callbackUrl?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Invalid email or password. Please try again.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div className="w-full max-w-md border border-white/10 bg-[#141416] p-8 shadow-2xl">
      <div className="mb-8 text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-[#c69e50]">
          Studio CMS
        </p>
        <h1 className="mt-2 font-display text-3xl text-[#f5f3ee]">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-sm text-[#a1a4a8]">
          The Flabbergast Creations
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a4a8]" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder="theflabbergastcreations@gmail.com"
              className="w-full border border-white/15 bg-[#0a0a0a] py-3 pl-10 pr-4 text-sm text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
            />
          </div>
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a4a8]" />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register("password")}
              placeholder="••••••••"
              className="w-full border border-white/15 bg-[#0a0a0a] py-3 pl-10 pr-4 text-sm text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
            />
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 bg-[#c69e50] px-5 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d] disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="mt-8 border-t border-white/10 pt-5 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#a1a4a8] transition-colors hover:text-[#c69e50]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portfolio
        </Link>
      </div>
    </div>
  );
}
