"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res =
        mode === "register"
          ? await register(name.trim(), email.trim(), password)
          : await login(email.trim(), password);

      localStorage.setItem("user", JSON.stringify(res.user));
      window.dispatchEvent(new Event("user-changed"));
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      <h1 className="mb-4 text-2xl font-bold">
        {mode === "register" ? "Create Account" : "Sign In"}
      </h1>

      {error && (
        <div className="mb-4 rounded bg-red-900/50 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Full Name</label>
            <input
              required
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              suppressHydrationWarning
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs text-zinc-400">Email</label>
          <input
            required
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            suppressHydrationWarning
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-400">Password</label>
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            suppressHydrationWarning
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          suppressHydrationWarning
          className="w-full rounded-lg bg-red-600 py-2 text-sm font-medium hover:bg-red-500 disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : mode === "register"
            ? "Register"
            : "Sign In"}
        </button>
      </form>

      <div className="mt-4 text-center text-sm text-zinc-400">
        {mode === "register" ? (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className="text-sky-400 hover:underline"
            >
              Sign in
            </button>
          </>
        ) : (
          <>
            New here?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className="text-sky-400 hover:underline"
            >
              Create an account
            </button>
          </>
        )}
      </div>
    </div>
  );
}
