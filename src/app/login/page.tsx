
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setMessage(error.message || "Invalid email or password.");
        return;
      }

      setMessage("Login successful! Redirecting...");

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8f7] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#b91c35]">
            REDORA
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Every Drop. A New Hope.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">
            Welcome Back!
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Sign in to continue your journey with REDORA.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-red-100 bg-white p-6 shadow-xl shadow-red-100/40 sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              placeholder="example@email.com"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none transition focus:border-[#b91c35] focus:ring-2 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-900 outline-none transition focus:border-[#b91c35] focus:ring-2 focus:ring-red-100"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-[#b91c35]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#b91c35] py-3.5 font-semibold text-white transition hover:bg-[#991b30] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <a
              href="/register"
              className="font-semibold text-[#b91c35] hover:underline"
            >
              Create Account
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}
