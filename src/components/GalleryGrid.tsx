"use client";

import type { SyntheticEvent } from "react";
import type { FilterCategory, Photo } from "@/data/photos";
import { siteConfig } from "@/data/siteConfig";
import type { ViewMode } from "./TopBar";

interface GalleryGridProps {
  photos: Photo[];
  category: FilterCategory;
  viewMode: ViewMode;
  onOpenLightbox: (photoId: number) => void;
}

function buildSvgPlaceholder(label: string): string {
  const safe = label.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="100%" height="100%" fill="#1c1c1e"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#8a8881" font-family="monospace" font-size="24">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function handleImageFallback(
  event: SyntheticEvent<HTMLImageElement>,
  fallbackLabel: string
) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === "true") return;
  img.dataset.fallbackApplied = "true";
  img.src = buildSvgPlaceholder(fallbackLabel);
}

export function GalleryGrid({
  photos,
  category,
  viewMode,
  onOpenLightbox,
}: GalleryGridProps) {
  const isExhibition = viewMode === "exhibition";
  const activeSeries = siteConfig.series[category] ?? siteConfig.series.All;
  const plateCount = String(photos.length).padStart(2, "0");

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-36 sm:pt-40 pb-24 overflow-x-clip">
      {/* Dynamic Series & Mode Editorial Header */}
      <section
        key={`${category}-${viewMode}`}
        className="mb-10 sm:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-up"
      >
        <div>
          <p
            id="view-subtitle"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted mb-2"
          >
            {isExhibition
              ? `Exhibition — ${plateCount} Plate${photos.length === 1 ? "" : "s"}`
              : `Contact Sheet Proofing — ${plateCount} Frame${photos.length === 1 ? "" : "s"}`}
          </p>
          <h1
            id="view-heading"
            className="font-serif text-4xl sm:text-6xl tracking-tight leading-[1.02]"
          >
            {activeSeries.title}
          </h1>
        </div>
        <div className="max-w-sm space-y-1.5">
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            {activeSeries.description}
          </p>
          <p className="font-mono text-[11px] text-muted/80">
            {isExhibition
              ? "Select any frame to open the viewfinder & EXIF notes."
              : "Engage the 2.2x optical loupe to inspect grain & focus."}
          </p>
        </div>
      </section>

      {/* Dynamic Gallery Grid */}
      {photos.length === 0 ? (
        <div className="py-20 text-center hairline-all rounded-lg surface-card">
          <p className="font-serif text-2xl mb-1">No frames in this series yet.</p>
          <p className="font-mono text-xs text-muted">
            Select another series or add photographs in src/data/photos.ts.
          </p>
        </div>
      ) : isExhibition ? (
        <div
          id="gallery-root"
          className="grid grid-cols-1 md:grid-cols-12 gap-y-14 sm:gap-y-24 md:gap-x-10 items-start transition-all duration-300"
        >
          {photos.map((photo, idx) => (
            <article
              key={`${photo.id}-${viewMode}`}
              onClick={() => onOpenLightbox(photo.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenLightbox(photo.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open ${photo.title} in viewfinder`}
              className={`photo-card group cursor-pointer ${photo.spanClass} animate-fade-up focus:outline-none focus-visible:ring-1 focus-visible:ring-current rounded-[2px]`}
              style={{ animationDelay: `${Math.min(idx, 10) * 40}ms` }}
            >
              <div className={`photo-frame ${photo.aspect} w-full rounded-[2px]`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  onError={(e) => handleImageFallback(e, photo.title)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3.5 space-y-1 min-w-0">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-muted shrink-0">
                    [{photo.frameCode}]
                  </span>
                  <h2 className="font-serif text-2xl tracking-tight leading-snug group-hover:opacity-70 transition-opacity truncate">
                    {photo.title}
                  </h2>
                </div>
                <div className="flex items-baseline justify-between gap-3 min-w-0">
                  <p className="text-xs text-muted truncate">
                    {photo.location} &mdash; {photo.series}
                  </p>
                  <span className="font-mono text-[11px] text-muted shrink-0 hidden sm:inline max-w-[48%] truncate">
                    {photo.lens}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          id="gallery-root"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 transition-all duration-300"
        >
          {photos.map((photo, idx) => (
            <article
              key={`${photo.id}-${viewMode}`}
              onClick={() => onOpenLightbox(photo.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenLightbox(photo.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open ${photo.title} in viewfinder`}
              className="photo-card group cursor-pointer p-3.5 rounded-lg surface-card hairline-all animate-fade-up focus:outline-none focus-visible:ring-1 focus-visible:ring-current"
              style={{ animationDelay: `${Math.min(idx, 12) * 30}ms` }}
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-muted mb-2.5">
                <span className="px-1.5 py-0.5 rounded hairline-all text-[10px]">
                  {photo.frameCode}
                </span>
                <span>{photo.series.toUpperCase()}</span>
                <span>{photo.year}</span>
              </div>
              <div
                className="photo-frame aspect-[4/3] w-full rounded-[2px] loupe-target"
                data-full-src={photo.url}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  onError={(e) => handleImageFallback(e, photo.frameCode)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3 pt-2.5 hairline-t flex items-center justify-between gap-2">
                <span className="font-serif text-lg truncate">{photo.title}</span>
                <span className="font-mono text-[10px] text-muted shrink-0">
                  {photo.camera}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
