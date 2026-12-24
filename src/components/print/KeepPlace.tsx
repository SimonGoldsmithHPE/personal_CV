"use client";

import { useEffect } from "react";

/**
 * Goes back to where the reader was once they have printed the page. The paper version is much
 * shorter, and after printing twice in a row Chrome would leave them where that version ends.
 */
export function KeepPlace() {
  useEffect(() => {
    let place = 0;
    const remember = () => {
      place = window.scrollY;
    };
    const goBack = () => {
      if (window.scrollY !== place) window.scrollTo({ top: place, behavior: "instant" });
    };
    window.addEventListener("beforeprint", remember);
    window.addEventListener("afterprint", goBack);
    return () => {
      window.removeEventListener("beforeprint", remember);
      window.removeEventListener("afterprint", goBack);
    };
  }, []);

  return null;
}
