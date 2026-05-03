"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-black text-white">
            T
          </span>
          <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            TaskFlow
          </span>
        </Link>

        {session && (
          <>
            {/* Desktop nav */}
            <div className="hidden items-center gap-6 md:flex">
              <Link href="/dashboard" className="text-sm text-gray-400 transition hover:text-white">
                Dashboard
              </Link>
              <Link href="/projects" className="text-sm text-gray-400 transition hover:text-white">
                Projects
              </Link>
              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 py-1.5 pl-3 pr-1.5">
                <div className="text-right">
                  <p className="text-xs font-medium text-white">{session.user.name}</p>
                  <p className="text-[10px] text-gray-500">{session.user.role}</p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400 transition hover:bg-red-500/20"
                >
                  Logout
                </button>
              </div>
            </div>

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Mobile menu */}
      {session && mobileOpen && (
        <div className="border-t border-white/10 bg-gray-950 px-4 py-3 md:hidden">
          <Link href="/dashboard" className="block py-2 text-sm text-gray-400" onClick={() => setMobileOpen(false)}>Dashboard</Link>
          <Link href="/projects" className="block py-2 text-sm text-gray-400" onClick={() => setMobileOpen(false)}>Projects</Link>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-xs text-gray-500">{session.user.name} · {session.user.role}</span>
            <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-xs text-red-400">Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
}
