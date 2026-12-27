import React, { useState, useMemo } from "react";
import { Download } from "lucide-react";
import { TrainingStudio } from "./components/TrainingStudio";
import {
  RoseramSuiteStudio,
  type StudioView,
} from "./components/RoseramSuiteStudio";

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>("curriculum");
  const [suiteExportSignal, setSuiteExportSignal] = useState<number>(0);
  const [archiveExportSignal, setArchiveExportSignal] = useState<number>(0);

  const initialTrainingSlug = useMemo(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("episode");
  }, []);

  const navItems: Array<{ id: StudioView; label: string }> = [
    { id: "curriculum", label: "Curriculum" },
    { id: "suite", label: "Product Suite" },
    { id: "income", label: "Income Model" },
    { id: "archive", label: "Saved Masters" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-15 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setActiveView("curriculum");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="text-base sm:text-[17px] font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 font-display"
        >
          Roseram Academy
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? "text-slate-950 border-slate-950 font-semibold"
                    : "text-slate-500 border-transparent hover:text-slate-950"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            if (activeView === "archive") {
              setArchiveExportSignal((n) => n + 1);
            } else {
              setSuiteExportSignal((n) => n + 1);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download .MP4</span>
        </button>
      </header>

      {activeView === "archive" ? (
        <TrainingStudio
          initialLessonSlug={initialTrainingSlug}
          exportSignal={archiveExportSignal}
        />
      ) : (
        <RoseramSuiteStudio
          activeView={activeView}
          onChangeView={setActiveView}
          exportSignal={suiteExportSignal}
        />
      )}
    </div>
  );
}
