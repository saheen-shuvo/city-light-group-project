"use client";

import { useEffect } from "react";

const SESSION_KEY = "city-light-visit-tracked";

export default function VisitorTracker() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) {
        return;
      }

      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors (e.g. privacy mode) and still count.
    }

    void fetch("/stats/visits", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true,
    }).catch(() => {
      // Visit tracking is best-effort and must never affect the page.
    });
  }, []);

  return null;
}
