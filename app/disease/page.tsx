"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DemoBadge } from "@/components/ui/Badge";
import { UploadZone } from "@/components/disease/UploadZone";
import { ResultCard } from "@/components/disease/ResultCard";
import { diseaseModel, type DiseaseAnalysis } from "@/lib/disease-model";

/** Longest side of the analysis image; keeps large phone photos cheap. */
const MAX_ANALYSIS_DIMENSION = 1024;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image file."));
    img.src = url;
  });
}

/**
 * Draw the image into a canvas downsampled to a bounded size and return its
 * pixel data. Resizing here keeps phone photos (often 12MP+) fast; the model
 * stride-samples further internally.
 */
function getDownsampledImageData(img: HTMLImageElement): ImageData {
  const scale = Math.min(
    1,
    MAX_ANALYSIS_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight)
  );
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.drawImage(img, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

export default function DiseasePage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pendingUrl = useRef<string | null>(null);

  // Revoke object URLs when replaced / on unmount.
  useEffect(() => {
    return () => {
      if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    };
  }, []);

  const handleImageSelected = useCallback((file: File) => {
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    const url = URL.createObjectURL(file);
    pendingUrl.current = url;
    setPreviewUrl(url);
    setResult(null);
    setError(null);
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!previewUrl || analyzing) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const img = await loadImage(previewUrl);
      const imageData = getDownsampledImageData(img);
      const analysis = await diseaseModel.analyze(imageData);
      setResult(analysis);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while analysing the photo."
      );
    } finally {
      setAnalyzing(false);
    }
  }, [previewUrl, analyzing]);

  return (
    <main className="space-backdrop min-h-screen bg-night text-slate-200">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        {/* Persistent demo banner */}
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4">
          <p className="text-sm font-medium text-amber-300">
            Demo mode — heuristic image analysis, not a trained model. This is
            not a real diagnosis; always consult an agricultural extension
            officer.
          </p>
          <DemoBadge />
        </div>

        <header className="mt-6">
          <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
            AgriTwin · Field Shift
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-50 sm:text-4xl">
            Disease Analyzer
          </h1>
          <p className="mt-2 max-w-prose text-sm text-slate-400 sm:text-base">
            Point your camera at a leaf and get a demo assessment of visible
            stress signals. This MVP uses a transparent colour heuristic — a
            real deployment would plug a trained plant-disease model into the
            same interface.
          </p>
        </header>

        <div className="mt-6 space-y-4">
          <UploadZone
            onImageSelected={handleImageSelected}
            previewUrl={previewUrl}
            disabled={analyzing}
          />

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!previewUrl || analyzing}
            className="w-full rounded-2xl bg-emerald-500 px-6 py-3.5 text-base font-semibold text-night transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {analyzing ? "Analyzing…" : "Analyze photo"}
          </button>

          {analyzing && (
            <div
              role="status"
              className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-night-soft p-6"
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent"
              />
              <p className="text-sm text-slate-300">
                Scanning leaf pixels with the demo heuristic…
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          {result && (
            <ResultCard result={result} modelName={diseaseModel.name} />
          )}
        </div>

        <footer className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-500">
          <p>
            Honest note: this analyzer is a hackathon demo. Its &quot;assessments&quot;
            come from simple colour rules, not from training on diseased plants.
            For real crop problems, always get a second opinion from a qualified
            agronomist or your local extension service.
          </p>
        </footer>
      </div>
    </main>
  );
}
