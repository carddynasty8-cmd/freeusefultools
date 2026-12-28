import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** Switches between the default dark look and the light look, and remembers the choice. */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // The choice still applies for this visit when storage is unavailable.
    }
    setDark(next);
  }

  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" onClick={toggle} className={cn(className)}>
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      {dark ? "Light theme" : "Dark theme"}
    </button>
  );
}
