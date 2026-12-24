"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@/lib/types";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [light, setLight] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {
      // ignore invalid localStorage
    }
  }, [pathname]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  function handleSignOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  }

  function toggleTheme() {
    setLight((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("light", next);
      return next;
    });
  }

  const navItems = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/watchlist", label: "Watchlist", icon: "🔖" },
    { href: "/history", label: "History", icon: "🕒" },
    ...(user?.role === "ADMIN"
      ? [{ href: "/admin", label: "Admin", icon: "⚙️" }]
      : []),
  ];

  return (
    <>
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 md:h-16 md:flex-nowrap md:py-0">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-white">
            <span className="flex h-7 w-9 items-center justify-center rounded bg-red-600 text-xs">
              ▶
            </span>
            <span className="text-base">Mini-OTT</span>
          </Link>

          {/* Search bar: full width on mobile row 2, centered on desktop */}
          <form
            onSubmit={handleSearch}
            className="order-3 flex w-full gap-2 md:order-2 md:max-w-md md:flex-1"
          >
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white placeholder-zinc-400 focus:border-red-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-zinc-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700"
            >
              Search
            </button>
          </form>

          {/* Right actions */}
          <div className="order-2 flex items-center gap-2 md:order-3">
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              {light ? "🌙 Dark" : "☀️ Light"}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden text-sm text-zinc-300 sm:inline">
                  {user.name || user.email}
                </span>
                <button
                  onClick={handleSignOut}
                  className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="fixed top-16 left-0 bottom-0 z-30 hidden w-52 border-r border-zinc-800 bg-zinc-950 p-3 md:block">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-zinc-800 bg-zinc-950/95 py-2 backdrop-blur md:hidden">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium transition ${
                active ? "text-red-500" : "text-zinc-400 hover:text-white"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
