"use client";

import { useEffect, useRef } from "react";

interface OpticalLoupeProps {
  enabled: boolean;
}

const MAGNIFICATION = 2.2;

export function OpticalLoupe({ enabled }: OpticalLoupeProps) {
  const loupeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loupeEl = loupeRef.current;
    if (!loupeEl) return;

    if (!enabled) {
      loupeEl.classList.remove("active");
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest(
        ".loupe-target"
      ) as HTMLElement | null;

      if (!target) {
        loupeEl.classList.remove("active");
        return;
      }

      const rect = target.getBoundingClientRect();
      const imgUrl = target.dataset.fullSrc;
      if (!imgUrl || rect.width === 0 || rect.height === 0) {
        loupeEl.classList.remove("active");
        return;
      }

      const relX = ((event.clientX - rect.left) / rect.width) * 100;
      const relY = ((event.clientY - rect.top) / rect.height) * 100;

      loupeEl.style.left = `${event.clientX}px`;
      loupeEl.style.top = `${event.clientY}px`;
      loupeEl.style.backgroundImage = `url('${imgUrl}')`;
      loupeEl.style.backgroundSize = `${rect.width * MAGNIFICATION}px ${
        rect.height * MAGNIFICATION
      }px`;
      loupeEl.style.backgroundPosition = `${relX}% ${relY}%`;
      loupeEl.classList.add("active");
    };

    const handleMouseLeave = () => {
      loupeEl.classList.remove("active");
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      loupeEl.classList.remove("active");
    };
  }, [enabled]);

  return <div ref={loupeRef} id="optical-loupe" aria-hidden="true" />;
}
