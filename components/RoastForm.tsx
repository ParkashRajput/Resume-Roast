// components/RoastForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Spinner from "@/components/Spinner";

type InputType = "resume" | "linkedin";

export default function RoastForm() {
  const router = useRouter();
  const [inputType, setInputType] = useState<InputType>("resume");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const charCount = text.length;
  const tooShort = charCount > 0 && charCount < 100;
  const tooLong = charCount > 15000;

  async function extractPdfText(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/extract-pdf", { method: "POST", body: formData });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Couldn't read that PDF.");
    }
    const { text: extracted } = await res.json();
    return extracted as string;
  }

  async function handleFile(file: File) {
    setError(null);
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("PDF must be under 5MB.");
      return;
    }
    try {
      setPdfLoading(true);
      const extracted = await extractPdfText(file);
      setText(extracted);
    } catch (err: any) {
      setError(err.message || "Couldn't read that PDF. Try pasting the text instead.");
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (text.length < 100) {
      setError("Paste at least 100 characters.");
      return;
    }
    if (text.length > 15000) {
      setError("That's too long — trim it down to 15,000 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, inputType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }
      router.push(`/r/${data.id}?new=1`);
    } catch (err) {
      setError("Network error. Try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      {/* Resume / LinkedIn toggle */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(["resume", "linkedin"] as InputType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setInputType(type)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
              inputType === type
                ? "bg-redpen border-redpen text-paper"
                : "border-paper/20 text-paper/60 hover:border-paper/40"
            }`}
          >
            {type === "resume" ? "Resume" : "LinkedIn profile"}
          </button>
        ))}
      </div>

      {/* Drop zone for PDF, only shown for resume */}
      {inputType === "resume" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`mb-3 rounded-lg border-2 border-dashed px-4 py-3 text-center text-sm transition-colors ${
            dragOver ? "border-highlight bg-highlight/10" : "border-paper/20 text-paper/50"
          }`}
        >
          {pdfLoading ? (
            <span className="flex items-center justify-center gap-2 text-paper/70">
              <Spinner className="h-4 w-4" />
              Reading your PDF...
            </span>
          ) : (
            <>
              Drop a PDF here, or{" "}
              <label className="underline cursor-pointer text-highlight">
                browse
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  disabled={pdfLoading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
              </label>
            </>
          )}
        </div>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={pdfLoading}
        placeholder={
          inputType === "resume"
            ? "Paste your resume text here..."
            : "Paste your LinkedIn Headline, About, and Experience sections here..."
        }
        rows={8}
        className="w-full rounded-lg bg-paper text-ink p-4 font-body text-sm leading-relaxed placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-highlight resize-y disabled:opacity-60"
      />

      <div className="flex items-center justify-between mt-2 text-xs">
        <span className={tooShort || tooLong ? "text-redpen" : "text-paper/40"}>
          {charCount.toLocaleString()} / 15,000 characters
          {tooShort && " — need at least 100"}
        </span>
      </div>

      {error && (
        <p className="mt-3 text-sm text-redpen bg-redpen/10 border border-redpen/30 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={loading || pdfLoading || text.length < 100}
        fullWidth
        className="mt-4 text-lg py-3"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <Spinner className="h-4 w-4" />
            Roasting...
          </span>
        ) : (
          "Roast me"
        )}
      </Button>
    </form>
  );
}