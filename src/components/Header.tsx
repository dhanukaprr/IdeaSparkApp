import { useState } from "react";
import {
  Sparkles,
  QrCode,
  Users,
  Lightbulb,
  Tv,
  Smartphone,
  SlidersHorizontal,
  Trophy,
  Copy,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { SessionData } from "../types";

interface HeaderProps {
  session: SessionData | null;
  currentTab: "projector" | "student" | "controls" | "results";
  onTabChange: (tab: "projector" | "student" | "controls" | "results") => void;
  onOpenQrModal: () => void;
  onToggleReveal?: () => void;
}

export function Header({
  session,
  currentTab,
  onTabChange,
  onOpenQrModal,
  onToggleReveal,
}: HeaderProps) {
  const [copied, setCopied] = useState(false);

  const copyJoinLink = () => {
    if (!session) return;
    const url = `${window.location.origin}/?session=${session.code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header id="main-header" className="bg-white border-b-4 border-amber-400 px-4 sm:px-6 lg:px-8 py-3.5 sticky top-0 z-40 shadow-md text-slate-900">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left: Logo & Session Title */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="bg-amber-100 p-2.5 sm:p-3 rounded-2xl flex items-center justify-center shadow-sm">
            <span className="text-2xl sm:text-3xl font-bold text-amber-600">⚡️</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs font-black uppercase tracking-widest text-slate-500">
                Live Session: IdeaSpark
              </h1>
              <span className="text-[10px] uppercase font-black tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                Live Wall
              </span>
            </div>
            <p className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-baseline gap-1.5 flex-wrap">
              <span>Improve This Business:</span>
              <span className="text-blue-600 underline decoration-amber-400 decoration-2 underline-offset-2">
                {session ? session.businessName : "Case Study"}
              </span>
            </p>
          </div>
        </div>

        {/* Center/Right: Session Pin, Metrics, Reveal & Navigation */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          
          {session && (
            <div className="flex items-center gap-2">
              {/* PIN Box */}
              <div className="bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-xl flex items-center gap-1.5 border border-slate-200 transition-colors">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">PIN:</span>
                <button
                  onClick={copyJoinLink}
                  title="Click to copy join link"
                  className="font-mono font-black text-slate-900 tracking-wider text-sm flex items-center gap-1 hover:text-blue-600 transition-colors"
                >
                  {session.code}
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>

              {/* QR Button */}
              <button
                onClick={onOpenQrModal}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-200 transition-colors flex items-center gap-1"
                title="Show QR Code"
              >
                <QrCode className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold hidden lg:inline">QR</span>
              </button>

              {/* Metric 1: Students */}
              <div className="bg-slate-100 px-3 py-1.5 rounded-xl text-center border border-slate-200">
                <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Students</span>
                <span className="text-sm sm:text-base font-black text-slate-800 leading-none">{session.participantsCount}</span>
              </div>

              {/* Metric 2: Ideas */}
              <div className="bg-blue-100 px-3 py-1.5 rounded-xl text-center border border-blue-200">
                <span className="block text-[9px] font-bold text-blue-600 uppercase tracking-tighter">Ideas</span>
                <span className="text-sm sm:text-base font-black text-blue-800 leading-none">{session.ideas.length}</span>
              </div>

              {/* Reveal All CTA Button */}
              {session.hideSubmissionsUntilReveal && onToggleReveal && (
                <button
                  onClick={onToggleReveal}
                  className={`px-3.5 sm:px-4 py-2 rounded-2xl font-black text-xs shadow-md transition-all flex items-center gap-1.5 ${
                    session.isRevealed
                      ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:scale-105 active:scale-95 animate-pulse"
                  }`}
                  title={session.isRevealed ? "Hide Cards Again" : "Reveal all cards to class"}
                >
                  {session.isRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Hide Cards</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>REVEAL ALL</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Navigation View Switcher */}
          <nav className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              id="tab-projector"
              onClick={() => onTabChange("projector")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentTab === "projector"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Projector</span>
            </button>

            <button
              id="tab-student"
              onClick={() => onTabChange("student")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentTab === "student"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Student</span>
            </button>

            <button
              id="tab-results"
              onClick={() => onTabChange("results")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentTab === "results"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Results</span>
            </button>

            <button
              id="tab-controls"
              onClick={() => onTabChange("controls")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentTab === "controls"
                  ? "bg-white text-blue-600 shadow-sm border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Controls</span>
            </button>
          </nav>

        </div>

      </div>
    </header>
  );
}
