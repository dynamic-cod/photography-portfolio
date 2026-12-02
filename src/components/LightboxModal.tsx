"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/data/photos";

interface LightboxModalProps {
  photos: Photo[];
  currentIndex: number;
  notesOpen: boolean;
  onClose: () => void;
  onNavigate: (step: number) => void;
  onToggleNotes: () => void;
}

export function LightboxModal({
  photos,
  currentIndex,
  notesOpen,
  onClose,
  onNavigate,
  onToggleNotes,
}: LightboxModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const isOpen = currentIndex >= 0 && currentIndex < photos.length;
  const photo = isOpen ? photos[currentIndex] : null;
  const isImageReady = photo ? loadedSrc === photo.url : false;

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      closeButtonRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (photo && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoadedSrc(photo.url);
    }
  }, [photo]);

  if (!isOpen || !photo) {
    return null;
  }

  return (
    <div
      id="lightbox"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#08080A]/96 text-[#F2F1ED] backdrop-blur-xl transition-opacity duration-300 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Photograph Lightbox"
    >
      {/* Top Lightbox Bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span
            id="lb-frame-code"
            className="px-2 py-0.5 rounded border border-white/20 text-white/90"
          >
            {photo.frameCode}
          </span>
          <span id="lb-counter" className="text-white/50">
            {currentIndex + 1} / {photos.length}
          </span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span
            id="lb-title-top"
            className="hidden sm:inline font-sans text-sm text-white/90"
          >
            {photo.title}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            id="lb-toggle-notes"
            type="button"
            aria-pressed={notesOpen}
            onClick={onToggleNotes}
            className="px-3 py-1.5 rounded-full border border-white/20 text-xs font-mono hover:bg-white/10 transition-colors cursor-pointer"
            style={{
              backgroundColor: notesOpen
                ? "rgba(255,255,255,0.18)"
                : "transparent",
            }}
          >
            Field Notes &amp; EXIF
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close Lightbox"
            className="p-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Center Stage with Viewfinder Corner Brackets */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-10 overflow-hidden select-none">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => onNavigate(-1)}
          aria-label="Previous Photograph"
          className="absolute left-3 sm:left-6 z-20 p-3 rounded-full bg-black/50 border border-white/15 text-white/80 hover:text-white hover:bg-black/80 transition-all cursor-pointer"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Image Wrapper with Subtle Viewfinder Marks */}
        <div className="relative max-w-full max-h-full flex items-center justify-center">
          <span className="pointer-events-none absolute -top-2.5 -left-2.5 w-3.5 h-3.5 border-t border-l border-white/35" />
          <span className="pointer-events-none absolute -top-2.5 -right-2.5 w-3.5 h-3.5 border-t border-r border-white/35" />
          <span className="pointer-events-none absolute -bottom-2.5 -left-2.5 w-3.5 h-3.5 border-b border-l border-white/35" />
          <span className="pointer-events-none absolute -bottom-2.5 -right-2.5 w-3.5 h-3.5 border-b border-r border-white/35" />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            id="lb-image"
            src={photo.url}
            alt={photo.title}
            onLoad={() => setLoadedSrc(photo.url)}
            style={{ opacity: isImageReady ? 1 : 0.35 }}
            className="max-h-[72vh] sm:max-h-[76vh] max-w-[88vw] object-contain rounded-[2px] shadow-2xl transition-opacity duration-300"
          />
        </div>

        {/* Next Button */}
        <button
          type="button"
          onClick={() => onNavigate(1)}
          aria-label="Next Photograph"
          className="absolute right-3 sm:right-6 z-20 p-3 rounded-full bg-black/50 border border-white/15 text-white/80 hover:text-white hover:bg-black/80 transition-all cursor-pointer"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Toggleable Field Notes & EXIF Drawer Overlay */}
        {notesOpen && (
          <div
            id="lb-notes-panel"
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-8 sm:bottom-6 sm:w-[400px] max-h-[55vh] overflow-y-auto rounded-xl bg-[#121215]/95 border border-white/15 p-5 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <h3 id="lb-note-title" className="font-serif text-2xl text-white">
                {photo.title}
              </h3>
              <span id="lb-note-year" className="font-mono text-xs text-white/50">
                {photo.year}
              </span>
            </div>
            <p
              id="lb-note-location"
              className="font-mono text-[11px] uppercase tracking-wider text-amber-400/90 mb-3"
            >
              {photo.location}
            </p>
            <p
              id="lb-note-story"
              className="text-xs sm:text-sm text-white/75 leading-relaxed mb-4"
            >
              {photo.story}
            </p>

            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div>
                <span className="block text-white/40 text-[10px]">CAMERA</span>
                <span id="lb-exif-camera" className="text-white/90">
                  {photo.camera}
                </span>
              </div>
              <div>
                <span className="block text-white/40 text-[10px]">OPTIC</span>
                <span id="lb-exif-lens" className="text-white/90">
                  {photo.lens}
                </span>
              </div>
              <div className="col-span-2 pt-1">
                <span className="block text-white/40 text-[10px]">
                  EXPOSURE TELEMETRY
                </span>
                <span id="lb-exif-settings" className="text-white/90">
                  {photo.settings}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Lightbox Caption Strip */}
      <div className="px-4 sm:px-8 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex items-center gap-3">
          <span
            id="lb-bottom-series"
            className="font-mono text-[11px] uppercase tracking-wider text-white/50"
          >
            {photo.series}
          </span>
          <span className="text-white/25">&bull;</span>
          <span id="lb-bottom-location" className="text-white/80">
            {photo.location} ({photo.year})
          </span>
        </div>
        <div id="lb-bottom-exif" className="font-mono text-[11px] text-white/60">
          {photo.camera} &middot; {photo.lens} &middot; {photo.settings}
        </div>
      </div>
    </div>
  );
}
