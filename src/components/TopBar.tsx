"use client";

import { FILTER_CATEGORIES, type FilterCategory } from "@/data/photos";
import { siteConfig } from "@/data/siteConfig";

export type ThemeMode = "paper" | "darkroom";
export type ViewMode = "exhibition" | "contact";

interface TopBarProps {
  theme: ThemeMode;
  viewMode: ViewMode;
  category: FilterCategory;
  totalCount: number;
  loupeActive: boolean;
  onToggleTheme: () => void;
  onSetViewMode: (mode: ViewMode) => void;
  onSetCategory: (cat: FilterCategory) => void;
  onResetFilters: () => void;
  onToggleLoupe: () => void;
  onOpenDrawer: () => void;
}

export function TopBar({
  theme,
  viewMode,
  category,
  totalCount,
  loupeActive,
  onToggleTheme,
  onSetViewMode,
  onSetCategory,
  onResetFilters,
  onToggleLoupe,
  onOpenDrawer,
}: TopBarProps) {
  const isDarkroom = theme === "darkroom";
  const isExhibition = viewMode === "exhibition";

  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md hairline-b"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg) 86%, transparent)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Photographer Identity */}
        <div className="flex items-baseline gap-3 min-w-0">
          <button
            type="button"
            onClick={onResetFilters}
            className="font-serif text-xl sm:text-[26px] tracking-tight leading-none text-left hover:opacity-75 transition-opacity truncate cursor-pointer"
          >
            {siteConfig.name}
          </button>
          <span className="hidden lg:inline-block font-mono text-[11px] uppercase tracking-widest text-muted truncate">
            {siteConfig.role}
          </span>
        </div>

        {/* Center: View Mode Switcher Pill */}
        <div
          className="flex items-center p-0.5 sm:p-1 rounded-full hairline-all surface-card shrink-0"
          role="tablist"
          aria-label="Gallery View Mode"
        >
          <button
            id="btn-mode-exhibition"
            type="button"
            role="tab"
            aria-selected={isExhibition}
            onClick={() => onSetViewMode("exhibition")}
            className="px-2.5 sm:px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: isExhibition ? "var(--ink)" : "transparent",
              color: isExhibition ? "var(--bg)" : "var(--muted)",
            }}
          >
            Exhibition
          </button>
          <button
            id="btn-mode-contact"
            type="button"
            role="tab"
            aria-selected={!isExhibition}
            onClick={() => onSetViewMode("contact")}
            className="px-2.5 sm:px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: !isExhibition ? "var(--ink)" : "transparent",
              color: !isExhibition ? "var(--bg)" : "var(--muted)",
            }}
          >
            Contact Sheet
          </button>
        </div>

        {/* Right: Theme Toggle & Info Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            id="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            title="Switch Archival Paper / Darkroom"
            aria-label={`Switch to ${isDarkroom ? "Archival Paper" : "Darkroom"} theme`}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full hairline-all text-xs font-mono hover:opacity-75 transition-opacity cursor-pointer"
          >
            <span
              id="theme-dot"
              className={`w-2 h-2 rounded-full inline-block ${
                isDarkroom ? "bg-red-500" : "bg-amber-700"
              }`}
            />
            <span id="theme-label" className="hidden sm:inline">
              {isDarkroom ? "Darkroom" : "Paper"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-full hairline-all text-[11px] sm:text-xs font-medium hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline">Info / </span>Contact
          </button>
        </div>
      </div>

      {/* Sub-bar: Series Filter & Contact Sheet Loupe Control */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 py-2.5 flex items-center justify-between gap-3 sm:gap-4 hairline-t text-xs">
        <nav
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar"
          aria-label="Photography Series"
        >
          {FILTER_CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                data-cat={cat}
                aria-pressed={active}
                onClick={() => onSetCategory(cat)}
                className="cat-btn px-3 py-1 rounded-full transition-all whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--ink)" : "transparent",
                  color: active ? "var(--bg)" : "var(--muted)",
                }}
              >
                {cat}
                {cat === "All" && (
                  <span className="font-mono text-[10px] opacity-60 ml-1">
                    {String(totalCount).padStart(2, "0")}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Loupe Toggle (Visible in Contact Sheet Mode) */}
        {!isExhibition && (
          <div id="loupe-control-wrap" className="flex items-center gap-2 shrink-0">
            <button
              id="loupe-toggle-btn"
              type="button"
              aria-pressed={loupeActive}
              onClick={onToggleLoupe}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full hairline-all font-mono text-[11px] transition-all cursor-pointer"
              style={{
                backgroundColor: loupeActive ? "var(--ink)" : "transparent",
                color: loupeActive ? "var(--bg)" : "var(--ink)",
              }}
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span id="loupe-status-text">
                {loupeActive ? "Loupe: On" : "Loupe: Off"}
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
