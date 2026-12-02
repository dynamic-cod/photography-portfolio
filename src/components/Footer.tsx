"use client";

import { siteConfig } from "@/data/siteConfig";

interface FooterProps {
  onOpenDrawer: () => void;
}

export function Footer({ onOpenDrawer }: FooterProps) {
  return (
    <footer className="hairline-t py-8 px-4 sm:px-8 text-xs text-muted">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="font-mono text-[11px]">
          &copy; {new Date().getFullYear()} {siteConfig.archiveTitle}. ALL RIGHTS
          RESERVED.
        </div>
        <div className="flex items-center gap-6 font-mono text-[11px]">
          <span>{siteConfig.location.toUpperCase()}</span>
          <button
            type="button"
            onClick={onOpenDrawer}
            className="underline underline-offset-4 hover:opacity-75 cursor-pointer"
          >
            COMMISSION &amp; PRINTS
          </button>
        </div>
      </div>
    </footer>
  );
}
