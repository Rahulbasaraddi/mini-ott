"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@/lib/types";

const ADMIN_EMAIL = "rahulraddibasaraddi@gmail.com";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const loadUser = () => {
      try {
        const stored = localStorage.getItem("user");
        setUser(stored ? JSON.parse(stored) : null);
      } catch {
        setUser(null);
      }
    };

    loadUser();
    window.addEventListener("user-changed", loadUser);
    window.addEventListener("storage", loadUser);

    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const initial = savedTheme === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("light", initial === "light");

    return () => {
      window.removeEventListener("user-changed", loadUser);
      window.removeEventListener("storage", loadUser);
    };
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.classList.toggle("light", next === "light");
  }

  function handleLogout() {
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new Event("user-changed"));
    router.push("/login");
  }

  const displayName = user?.name || user?.email?.split("@")[0];
  const isLight = theme === "light";
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    if (active) {
      return isLight
        ? "block rounded-lg bg-zinc-200 px-3 py-2 text-sm font-medium text-zinc-900"
        : "block rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-white";
    }
    return isLight
      ? "block rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-200/70"
      : "block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800/70";
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-4 border-b px-4 ${
          isLight
            ? "border-zinc-200 bg-white text-zinc-900"
            : "border-zinc-800 bg-[#0f0f0f] text-white"
        }`}
      >
        <Link href="/" className="shrink-0 font-bold">
          <span className="rounded bg-red-600 px-2 py-0.5 text-white">▶</span> Mini-OTT
        </Link>

        <form action="/" className="mx-auto flex w-full max-w-xl">
          <input
            name="q"
            placeholder="Search"
            suppressHydrationWarning
            className={`w-full min-w-0 rounded-l-full border px-4 py-1.5 text-sm outline-none ${
              isLight
                ? "border-zinc-300 bg-zinc-50 text-zinc-900 placeholder:text-zinc-500"
                : "border-zinc-700 bg-[#121212] text-white placeholder:text-zinc-400"
            }`}
          />
          <button
            suppressHydrationWarning
            className={`rounded-r-full border border-l-0 px-5 text-sm font-medium ${
              isLight
                ? "border-zinc-300 bg-zinc-200 text-zinc-900 hover:bg-zinc-300"
                : "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
            }`}
          >
            Search
          </button>
        </form>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            suppressHydrationWarning
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              isLight
                ? "border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                : "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
            }`}
          >
            {isLight ? "🌙 Dark" : "☀️ Light"}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{displayName}</span>
              <button
                type="button"
                onClick={handleLogout}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  isLight
                    ? "bg-zinc-200 text-zinc-900 hover:bg-zinc-300"
                    : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                }`}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-sky-500 hover:underline"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <aside
        className={`fixed bottom-0 left-0 top-14 z-40 hidden w-52 border-r p-3 md:block ${
          isLight
            ? "border-zinc-200 bg-zinc-50 text-zinc-900"
            : "border-zinc-800 bg-[#0f0f0f] text-white"
        }`}
      >
        <nav className="space-y-1">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/watchlist" className={navLinkClass("/watchlist")}>
            Watchlist
          </Link>
          <Link href="/history" className={navLinkClass("/history")}>
            History
          </Link>
          {isAdmin && (
            <Link href="/admin" className={navLinkClass("/admin")}>
              Admin
            </Link>
          )}
        </nav>
      </aside>
    </>
  );
}

export default Navbar;
