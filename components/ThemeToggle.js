"use client";
import { useEffect, useState } from "react";

export function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("theme", t); } catch {}
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const t = document.documentElement.getAttribute("data-theme") || localStorage.getItem("theme") || "spice";
    setDark(t === "spice-dark" || t === "kindred-dark");
  }, []);
  const toggle = () => {
    const t = dark ? "spice" : "spice-dark";
    applyTheme(t);
    setDark(!dark);
  };
  return (
    <button onClick={toggle} className="btn btn-ghost btn-circle" aria-label="Toggle theme" title="Toggle theme">
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
