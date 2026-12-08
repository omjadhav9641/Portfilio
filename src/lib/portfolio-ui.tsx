"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark";

interface PortfolioUIContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (next: ThemeMode) => void;
  skillFilter: string | null;
  selectSkillFilter: (skill: string | null) => void;
  activeProjectSlug: string | null;
  openProject: (slug: string) => void;
  closeProject: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
}

const PortfolioUIContext = createContext<PortfolioUIContextValue | null>(null);

function applyThemeToDom(next: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute("data-theme", next);
  root.style.colorScheme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "dark" ? "#0A0A0C" : "#F5F5F7");
  }
}

function readDomTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function subscribeTheme(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMedia = (e: MediaQueryListEvent) => {
    try {
      if (!localStorage.getItem("theme")) {
        applyThemeToDom(e.matches ? "dark" : "light");
        callback();
      }
    } catch {
      // Ignore storage errors
    }
  };

  window.addEventListener("oj-theme-change", callback);
  window.addEventListener("storage", callback);
  media.addEventListener("change", handleMedia);
  return () => {
    window.removeEventListener("oj-theme-change", callback);
    window.removeEventListener("storage", callback);
    media.removeEventListener("change", handleMedia);
  };
}

export function PortfolioUIProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    readDomTheme,
    () => "light"
  );
  const [skillFilter, setSkillFilter] = useState<string | null>(null);
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(
    null
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Enable post-paint theme transitions & sync #project-<slug> deep link
  useEffect(() => {
    requestAnimationFrame(() => {
      document.documentElement.setAttribute("data-theme-ready", "true");
    });

    const syncHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#project-")) {
        const slug = hash.slice("#project-".length).trim();
        if (slug) {
          setActiveProjectSlug(slug);
        }
      }
    };
    requestAnimationFrame(syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  // Global Ctrl/Cmd + K shortcut for CommandPalette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    applyThemeToDom(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event("oj-theme-change"));
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readDomTheme();
    const next: ThemeMode = current === "dark" ? "light" : "dark";
    setTheme(next);
  }, [setTheme]);

  const selectSkillFilter = useCallback((skill: string | null) => {
    setSkillFilter((prev) =>
      skill && prev?.toLowerCase() === skill.toLowerCase() ? null : skill
    );
    if (skill) {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const openProject = useCallback((slug: string) => {
    setActiveProjectSlug(slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#project-${slug}`);
    }
  }, []);

  const closeProject = useCallback(() => {
    setActiveProjectSlug(null);
    if (
      typeof window !== "undefined" &&
      window.location.hash.startsWith("#project-")
    ) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }, []);

  return (
    <PortfolioUIContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        skillFilter,
        selectSkillFilter,
        activeProjectSlug,
        openProject,
        closeProject,
        commandPaletteOpen,
        setCommandPaletteOpen,
      }}
    >
      {children}
    </PortfolioUIContext.Provider>
  );
}

export function usePortfolioUI() {
  const ctx = useContext(PortfolioUIContext);
  if (!ctx) {
    throw new Error("usePortfolioUI must be used within PortfolioUIProvider");
  }
  return ctx;
}
