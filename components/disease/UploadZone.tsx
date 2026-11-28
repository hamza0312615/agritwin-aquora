"use client";

import { useCallback, useRef, useState } from "react";

interface UploadZoneProps {
  onImageSelected: (file: File) => void;
  previewUrl: string | null;
  disabled?: boolean;
}

/**
 * Photo upload zone: a tap-to-open file input with `capture="environment"`
 * for phone cameras, plus click and drag-and-drop for desktop.
 */
export function UploadZone({ onImageSelected, previewUrl, disabled }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(false);
      if (disabled) return;
      const file = event.dataTransfer.files?.[0];
      if (file && file.type.startsWith("image/")) onImageSelected(file);
    },
    [disabled, onImageSelected]
  );

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-label="Upload a leaf photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImageSelected(file);
          // Reset so the same file can be picked twice in a row.
          event.target.value = "";
        }}
      />
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") openPicker();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex min-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
          dragging
            ? "border-emerald-400 bg-emerald-400/10"
            : "border-slate-700 bg-night-soft hover:border-emerald-400/60 hover:bg-emerald-400/5"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Selected leaf photo preview"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <span aria-hidden="true" className="text-4xl">
              🌿
            </span>
            <p className="font-medium text-slate-100">
              Tap to photograph a leaf
            </p>
            <p className="text-sm text-slate-400">
              …or drop an image here, or click to browse
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Daylight, leaf filling the frame, sharp focus
            </p>
          </div>
        )}
        {previewUrl && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-night/80 px-4 py-2 text-xs text-slate-300 backdrop-blur">
            <span>Photo ready — tap to replace</span>
            <span className="text-emerald-400">Change</span>
          </div>
        )}
      </div>
    </div>
  );
}
