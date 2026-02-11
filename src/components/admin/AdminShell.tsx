"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ADMIN_PASSWORD = "chauffr2026";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const pathname = usePathname();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setPassword("");
    } else {
      setPasswordError(true);
    }
  };

  // 1. Not authenticated: Login Screen
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#01446B] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-xl border border-white/20 bg-white/10 p-8 backdrop-blur-sm"
        >
          <h1 className="mb-2 text-center text-xl font-bold text-white">
            Admin Dashboard
          </h1>
          <p className="mb-6 text-center text-sm text-white/80">
            Enter the password to continue
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError(false);
            }}
            placeholder="Password"
            className="mb-4 w-full rounded-lg border border-white/30 bg-white/10 px-4 py-3 text-white placeholder:text-white/50 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/30"
            autoFocus
          />
          {passwordError && (
            <p className="mb-4 text-center text-sm text-red-300">
              Incorrect password
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-lg bg-white py-3 font-medium text-[#01446B] transition-colors hover:bg-white/90"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  // 2. Authenticated: Dashboard Layout with Sidebar + Contained Content
  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Sidebar Navigation */}
      <nav className="flex w-64 flex-none flex-col bg-[#01446B] p-4 text-white z-50">
        <h2 className="mb-6 px-3 text-sm font-semibold opacity-80">
          Admin
        </h2>
        <div className="flex flex-col gap-1">
          <Link
            href="/admin/home"
            className={`rounded-lg border-l-4 px-3 py-2 text-sm font-medium transition-all hover:bg-white/10 ${
              pathname === "/admin/home" ? "border-teal-400 bg-white/20 text-white" : "border-transparent text-white/70"
            }`}
          >
            Home
          </Link>
          <Link
            href="/admin/provisioning"
            className={`rounded-lg border-l-4 px-3 py-2 text-sm font-medium transition-all hover:bg-white/10 ${
              pathname === "/admin/provisioning" ? "border-teal-400 bg-white/20 text-white" : "border-transparent text-white/70"
            }`}
          >
            User Provisioning
          </Link>
          <Link
            href="/admin/home-configs"
            className={`rounded-lg border-l-4 px-3 py-2 text-sm font-medium transition-all hover:bg-white/10 ${
              pathname === "/admin/home-configs" ? "border-teal-400 bg-white/20 text-white" : "border-transparent text-white/70"
            }`}
          >
            Home Configs
          </Link>
        </div>
      </nav>

      {/* CRITICAL FIX: 
          Added 'relative' so that absolute children (like the Map Page) anchor here.
          Added 'min-h-0' and 'flex-1' to strictly contain content within the flex area.
      */}
      <main className="relative flex-1 min-w-0 min-h-0 overflow-hidden text-slate-900 bg-slate-50">
        {children}
      </main>
    </div>
  );
}