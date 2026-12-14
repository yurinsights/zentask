"use client";

import { useEffect } from "react";

export function RevealSections() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            target.classList.add("landing-reveal");
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.07 },
    );
    document
      .querySelectorAll(".landing [data-reveal]")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return null;
}
