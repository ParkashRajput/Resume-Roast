// components/ShareActions.tsx
"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { toPng } from "html-to-image";
import { useToast } from "@/components/ToastProvider";

export default function ShareActions({ roastId, isNew }: { roastId: string; isNew: boolean }) {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [email, setEmail] = useState("");
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    const node = document.getElementById("result-card");
    if (!node) return;
    setDownloading(true);
    try {
      await document.fonts.ready;

      const rect = node.getBoundingClientRect();

      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        width: Math.ceil(rect.width),
        height: Math.ceil(rect.height),
        style: { margin: "0" },
        backgroundColor: "#F7F3EA",
      });

      const link = document.createElement("a");
      link.download = `roast-my-resume-${roastId}.png`;
      link.href = dataUrl;
      link.click();

      showToast("Image downloaded");

      fetch(`/api/roast/${roastId}/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "image_download" }),
      }).catch(() => {});
    } catch (err) {
      console.error("Download failed:", err);
      showToast("Couldn't generate the image. Try again.", "error");
    } finally {
      setDownloading(false);
    }
  }

  function handleCopyLink() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => showToast("Link copied to clipboard"))
      .catch(() => showToast("Couldn't copy link", "error"));
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/roast/${roastId}/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (res.ok) {
      setEmailSubmitted(true);
      showToast("Saved! We'll keep this roast tied to your email.");
    } else {
      showToast("Couldn't save that email. Try again.", "error");
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-6 space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex-1 rounded-full border border-paper/20 text-paper px-5 py-3 text-sm hover:border-paper/40 transition-colors disabled:opacity-50"
        >
          {downloading ? "Preparing..." : "Download as image"}
        </button>
        <button
          onClick={handleCopyLink}
          className="flex-1 rounded-full border border-paper/20 text-paper px-5 py-3 text-sm hover:border-paper/40 transition-colors"
        >
          Copy share link
        </button>
      </div>

      {/* F6.4: sign-in prompt after roast completes, anonymous users only */}
      {isNew && !session?.user && (
        <div className="bg-paper/5 border border-paper/10 rounded-lg p-4 text-sm text-paper/70">
          <p className="mb-2">Sign in to save this to your account.</p>
          <button onClick={() => signIn("google")} className="text-highlight underline">
            Sign in with Google
          </button>
        </div>
      )}

      {/* F3.4: soft email ask, anonymous only, only right after creation */}
      {isNew && !session?.user && !emailSubmitted && (
        <form onSubmit={handleEmailSubmit} className="flex gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com — save this roast"
            className="flex-1 rounded-lg bg-paper/5 border border-paper/10 px-4 py-2 text-sm text-paper placeholder:text-paper/30 focus:outline-none focus:ring-1 focus:ring-highlight"
          />
          <button
            type="submit"
            className="rounded-lg bg-paper/10 px-4 py-2 text-sm hover:bg-paper/20 transition-colors"
          >
            Save
          </button>
        </form>
      )}
      {emailSubmitted && <p className="text-sm text-highlight">Saved — check your inbox for a copy.</p>}
    </div>
  );
}