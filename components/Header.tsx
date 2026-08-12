// components/Header.tsx
"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import Button from "@/components/Button";

export default function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="w-full flex items-center justify-between px-4 sm:px-6 py-4 max-w-3xl mx-auto">
      <Link href="/" className="font-display text-base sm:text-lg text-paper">
        RoastMyResume
      </Link>
      <div className="flex items-center gap-2 sm:gap-4 text-sm">
        {status === "loading" ? null : session?.user ? (
          <>
            <Button href="/my-roasts" variant="ghost" className="px-3 py-2 text-sm">
              My Roasts
            </Button>
            <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => signOut()}>
              Sign out
            </Button>
          </>
        ) : (
          <Button variant="ghost" className="px-3 py-2 text-sm" onClick={() => signIn("google")}>
            Sign in
          </Button>
        )}
      </div>
    </header>
  );
}