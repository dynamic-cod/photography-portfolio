"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { PHOTOS, type FilterCategory } from "@/data/photos";
import { TopBar, type ThemeMode, type ViewMode } from "./TopBar";
import { GalleryGrid } from "./GalleryGrid";
import { OpticalLoupe } from "./OpticalLoupe";
import { LightboxModal } from "./LightboxModal";
import { DossierDrawer } from "./DossierDrawer";
import { Footer } from "./Footer";

const THEME_STORAGE_KEY = "archive-theme";
const THEME_EVENT = "archive-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "darkroom"
      ? "darkroom"
      : "paper";
  } catch {
    return "paper";
  }
}

function getServerThemeSnapshot(): ThemeMode {
  return "paper";
}

export function PortfolioShell() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const [viewMode, setViewMode] = useState<ViewMode>("exhibition");
  const [category, setCategory] = useState<FilterCategory>("All");
  const [loupeActive, setLoupeActive] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [notesOpen, setNotesOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredPhotos = useMemo(() => {
    if (category === "All") return PHOTOS;
    return PHOTOS.filter((photo) => photo.series === category);
  }, [category]);

  // Keep <html> data-theme synchronized (and restore on dev Strict Mode remounts)
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.classList.toggle("theme-darkroom", theme === "darkroom");
  }, [theme]);

  // Lock body scroll when Lightbox or Dossier Drawer is open
  useEffect(() => {
    const isOverlayOpen = lightboxIndex !== -1 || drawerOpen;
    document.body.style.overflow = isOverlayOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, drawerOpen]);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "paper" ? "darkroom" : "paper";
    document.documentElement.setAttribute("data-theme", next);
    document.body.classList.toggle("theme-darkroom", next === "darkroom");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, [theme]);

  const handleSetViewMode = useCallback((mode: ViewMode) => {
    setViewMode(mode);
    if (mode === "exhibition") {
      setLoupeActive(false);
    }
  }, []);

  const handleSetCategory = useCallback((cat: FilterCategory) => {
    setCategory(cat);
    setLightboxIndex(-1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setCategory("All");
    setLightboxIndex(-1);
  }, []);

  const handleOpenLightbox = useCallback(
    (photoId: number) => {
      const idx = filteredPhotos.findIndex((p) => p.id === photoId);
      if (idx === -1) return;
      setLightboxIndex(idx);
    },
    [filteredPhotos]
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxIndex(-1);
  }, []);

  const handleNavigateLightbox = useCallback(
    (step: number) => {
      if (!filteredPhotos.length) return;
      setLightboxIndex(
        (prev) => (prev + step + filteredPhotos.length) % filteredPhotos.length
      );
    },
    [filteredPhotos.length]
  );

  const handleToggleNotes = useCallback(() => {
    setNotesOpen((prev) => !prev);
  }, []);

  // Global keyboard shortcuts (ArrowLeft, ArrowRight, Escape, I)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (lightboxIndex !== -1) {
        if (event.key === "Escape") {
          handleCloseLightbox();
        } else if (event.key === "ArrowRight") {
          handleNavigateLightbox(1);
        } else if (event.key === "ArrowLeft") {
          handleNavigateLightbox(-1);
        } else if (event.key.toLowerCase() === "i") {
          handleToggleNotes();
        }
      } else if (event.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    lightboxIndex,
    drawerOpen,
    handleCloseLightbox,
    handleNavigateLightbox,
    handleToggleNotes,
  ]);

  return (
    <>
      <OpticalLoupe
        enabled={loupeActive && viewMode === "contact" && lightboxIndex === -1}
      />

      <TopBar
        theme={theme}
        viewMode={viewMode}
        category={category}
        totalCount={PHOTOS.length}
        loupeActive={loupeActive}
        onToggleTheme={toggleTheme}
        onSetViewMode={handleSetViewMode}
        onSetCategory={handleSetCategory}
        onResetFilters={handleResetFilters}
        onToggleLoupe={() => setLoupeActive((prev) => !prev)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <GalleryGrid
        photos={filteredPhotos}
        category={category}
        viewMode={viewMode}
        onOpenLightbox={handleOpenLightbox}
      />

      <Footer onOpenDrawer={() => setDrawerOpen(true)} />

      <LightboxModal
        photos={filteredPhotos}
        currentIndex={lightboxIndex}
        notesOpen={notesOpen}
        onClose={handleCloseLightbox}
        onNavigate={handleNavigateLightbox}
        onToggleNotes={handleToggleNotes}
      />

      <DossierDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
