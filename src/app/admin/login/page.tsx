// src/app/admin/login/page.tsx
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0b1130] px-4 py-10"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(76, 26, 228, 0.28) 0%, rgba(11, 17, 48, 0) 60%)",
      }}
    >
      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-200/75 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to portfolio
        </Link>

        <div className="rounded-2xl border border-indigo-400/20 bg-[#101842]/75 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Welcome Back
            </h1>
            <p className="mt-2 text-sm text-indigo-200/80">
              Sign in to access your portfolio dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="ml-1 block text-xs font-medium tracking-wider text-indigo-200/75 uppercase"
              >
                Email
              </label>
              <div className="group relative">
                <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-indigo-300/60 transition-colors group-focus-within:text-indigo-200" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-indigo-400/25 bg-[#080d24]/70 py-3 pr-4 pl-10 text-sm text-white transition-all outline-none placeholder:text-indigo-300/35 focus:border-[#818cf8] focus:bg-[#080d24] focus:ring-2 focus:ring-[#4c1ae4]/40 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="ml-1 block text-xs font-medium tracking-wider text-indigo-200/75 uppercase"
              >
                Password
              </label>
              <div className="group relative">
                <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-indigo-300/60 transition-colors group-focus-within:text-indigo-200" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-indigo-400/25 bg-[#080d24]/70 py-3 pr-10 pl-10 text-sm text-white transition-all outline-none placeholder:text-indigo-300/35 focus:border-[#818cf8] focus:bg-[#080d24] focus:ring-2 focus:ring-[#4c1ae4]/40 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={loading}
                  className="absolute top-3 right-3 text-indigo-300/60 transition-colors hover:text-white focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#4c1ae4] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#4c1ae4]/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5b2be8] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
