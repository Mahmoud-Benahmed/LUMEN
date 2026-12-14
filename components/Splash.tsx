"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";

export default function Splash() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("lumen-seen")) return;
    } catch {}
    setShow(true);
    const t = setTimeout(() => {
      setShow(false);
      try { localStorage.setItem("lumen-seen", "1"); } catch {}
    }, 1500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="splash fixed inset-0 z-50 grid place-items-center bg-ink">
      <Logo className="w-56" />
    </div>
  );
}
