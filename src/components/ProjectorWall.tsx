import { useState, useMemo } from "react";
import confetti from "canvas-confetti";
import {
  Users,
  Lightbulb,
  Flame,
  Clock,
  LayoutGrid,
  Eye,
  EyeOff,
  Sparkles,
  QrCode,
  Maximize,
  Minimize,
  X,
  MessageSquareQuote,
  ThumbsUp,
  Award,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { SessionData, IdeaItem, IdeaCategory, CATEGORIES_CONFIG } from "../types";
import { IdeaCard } from "./IdeaCard";
import { QRCodeSVG } from "qrcode.react";

interface ProjectorWallProps {
  session: SessionData;
  onToggleReveal: () => void;
  onOpenQrModal: () => void;
  onNavigateToResults: () => void;
}

export function ProjectorWall({
  session,
  onToggleReveal,
  onOpenQrModal,
  onNavigateToResults,
}: ProjectorWallProps) {
  const [sortBy, setSortBy] = useState<"votes" | "recent" | "category">("votes");
  const [selectedCategory, setSelectedCategory] = useState<IdeaCategory | "all">("all");
  const [spotlightIdea, setSpotlightIdea] = useState<IdeaItem | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Trigger celebration confetti on reveal
  const handleRevealWithCelebration = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });
    onToggleReveal();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Filter & Sort ideas
  const processedIdeas = useMemo(() => {
    let list = [...session.ideas];

    if (selectedCategory !== "all") {
      list = list.filter((i) => i.category === selectedCategory);
    }

    if (sortBy === "votes") {
      list.sort((a, b) => b.votes - a.votes || b.createdAt - a.createdAt);
    } else if (sortBy === "recent") {
      list.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortBy === "category") {
      list.sort((a, b) => a.category.localeCompare(b.category) || b.votes - a.votes);
    }

    return list;
  }, [session.ideas, selectedCategory, sortBy]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    session.ideas.forEach((i) => {
      counts[i.category] = (counts[i.category] || 0) + 1;
    });
    return counts;
  }, [session.ideas]);

  const topThree = useMemo(() => {
    return [...session.ideas].sort((a, b) => b.votes - a.votes).slice(0, 3);
  }, [session.ideas]);

  const isHidden = session.hideSubmissionsUntilReveal && !session.isRevealed;
  const joinUrl = `${window.location.origin}/?session=${session.code}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      
      {/* Top Projector Hero Banner */}
      <section className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-5 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Challenge & Prompt Details */}
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider rounded-full border border-amber-200 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Live Classroom Innovation Wall
              </span>
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                • Case Study: <strong className="text-slate-900">{session.businessName}</strong>
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              🎯 {session.targetChallenge}
            </h1>

            {session.businessDescription && (
              <p className="text-xs sm:text-sm text-slate-600 max-w-4xl line-clamp-2">
                {session.businessDescription}
              </p>
            )}
          </div>

          {/* Top Right Quick Controls */}
          <div className="flex items-center gap-2 sm:gap-3 self-start md:self-auto">
            {session.hideSubmissionsUntilReveal && (
              <button
                onClick={session.isRevealed ? onToggleReveal : handleRevealWithCelebration}
                className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 transition-transform active:scale-95 shadow-md ${
                  session.isRevealed
                    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:scale-105 animate-pulse"
                }`}
              >
                {session.isRevealed ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Hide Submissions</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>✨ REVEAL ALL ({session.ideas.length})</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={onNavigateToResults}
              className="px-4 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Award className="w-4 h-4 text-amber-700" />
              <span>Debrief & Results</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs border border-slate-200 transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>

        </div>
      </section>

      {/* Main Wall Layout (2-Column Desktop Grid) */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* Left/Center Column: Idea Cards & Controls */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Controls Bar: Category Filter Chips & Sort Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            
            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 sm:pb-0 no-scrollbar">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                  selectedCategory === "all"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                All ({session.ideas.length})
              </button>

              {(Object.keys(CATEGORIES_CONFIG) as IdeaCategory[]).map((catKey) => {
                const meta = CATEGORIES_CONFIG[catKey];
                const count = categoryCounts[catKey] || 0;
                const isSelected = selectedCategory === catKey;

                return (
                  <button
                    key={catKey}
                    onClick={() => setSelectedCategory(catKey)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                      isSelected
                        ? `${meta.badgeBg} shadow-sm ring-2 ring-blue-500`
                        : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                    }`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.shortLabel}</span>
                    {count > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sorter */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 self-start sm:self-auto shadow-sm">
              <button
                onClick={() => setSortBy("votes")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-colors ${
                  sortBy === "votes"
                    ? "bg-amber-100 text-amber-900"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                <span>Votes</span>
              </button>

              <button
                onClick={() => setSortBy("recent")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-colors ${
                  sortBy === "recent"
                    ? "bg-blue-100 text-blue-900"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>Recent</span>
              </button>

              <button
                onClick={() => setSortBy("category")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-colors ${
                  sortBy === "category"
                    ? "bg-purple-100 text-purple-900"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-purple-600" />
                <span>Grouped</span>
              </button>
            </div>

          </div>

          {/* Blind Brainstorming Locked Notification */}
          {isHidden && (
            <div className="mb-6 p-6 rounded-3xl bg-white border-2 border-dashed border-amber-400 text-center shadow-sm relative overflow-hidden">
              <div className="max-w-xl mx-auto space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider">
                  <EyeOff className="w-4 h-4 text-amber-600" />
                  Blind Brainstorming Active
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Submissions are Sealed Until Reveal
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Students are submitting ideas anonymously without anchoring bias. Click Reveal when ready to explore all cards together!
                </p>
                <div className="pt-2">
                  <button
                    onClick={handleRevealWithCelebration}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm tracking-wide shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 transition-transform"
                  >
                    ⚡️ Reveal All {session.ideas.length} Ideas on Wall
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Ideas Grid */}
          {processedIdeas.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center rounded-3xl bg-white border-2 border-dashed border-slate-300 shadow-sm min-h-[360px]">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 flex items-center justify-center text-amber-600 mb-4 shadow-sm">
                <Lightbulb className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1">
                Ready for Student Submissions
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6">
                Students can scan the QR code on the right or enter PIN <span className="font-mono text-blue-600 font-black">{session.code}</span> to submit ideas.
              </p>
              <button
                onClick={onOpenQrModal}
                className="px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                Expand Fullscreen QR Code
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
              {processedIdeas.map((idea, index) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  rank={sortBy === "votes" ? index + 1 : undefined}
                  isHidden={isHidden}
                  onSpotlight={(item) => setSpotlightIdea(item)}
                />
              ))}

              {/* Waiting Slot Indicator */}
              <div className="bg-white/60 p-5 rounded-3xl shadow-sm border-2 border-dashed border-slate-300 flex items-center justify-center italic text-slate-400 text-sm font-medium min-h-[140px]">
                Waiting for next student spark...
              </div>
            </div>
          )}

        </div>

        {/* Right Aside: Join Card & Leaderboard as featured in Vibrant Palette Design */}
        <aside className="w-full lg:w-80 flex flex-col gap-6 flex-shrink-0">
          
          {/* JOIN THE WALL CARD */}
          <div className="bg-white p-6 rounded-3xl shadow-xl border-t-8 border-blue-600 flex flex-col items-center text-center">
            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">
              JOIN THE WALL
            </h2>

            <div className="w-48 h-48 bg-slate-900 rounded-2xl flex items-center justify-center mb-4 p-3 shadow-inner">
              <div className="w-full h-full bg-white rounded-xl p-2 flex items-center justify-center">
                <QRCodeSVG
                  value={joinUrl}
                  size={148}
                  level="H"
                  includeMargin={false}
                />
              </div>
            </div>

            <p className="text-2xl font-black text-blue-600 tracking-tight font-mono">
              PIN: {session.code}
            </p>
            <p className="text-xs text-slate-500 font-bold mt-1">
              {window.location.host}
            </p>
            <p className="text-[11px] text-slate-400 mt-2 font-medium">
              No account needed. Just enter name.
            </p>
          </div>

          {/* TOP LEADERBOARD POD */}
          <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-black text-indigo-300 uppercase tracking-widest">
                  Top Leaderboard
                </h2>
                <TrendingUp className="w-4 h-4 text-indigo-300" />
              </div>

              <div className="space-y-4">
                {topThree.length > 0 ? (
                  topThree.map((item, idx) => {
                    const medalBg =
                      idx === 0
                        ? "bg-amber-400 text-indigo-950"
                        : idx === 1
                        ? "bg-slate-300 text-indigo-950"
                        : "bg-pink-400 text-indigo-950";

                    const titleLabel =
                      idx === 0 ? "Highest Voted" : idx === 1 ? "Class Favorite" : "Emerging Spark";

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSpotlightIdea(item)}
                        className="flex items-center gap-3 cursor-pointer p-2 rounded-2xl hover:bg-indigo-800/60 transition-colors"
                        title="Click to spotlight"
                      >
                        <div
                          className={`w-8 h-8 rounded-full ${medalBg} flex items-center justify-center font-black text-xs flex-shrink-0 shadow-sm`}
                        >
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-indigo-300 font-bold uppercase tracking-wider">
                            {titleLabel} • {item.votes} votes
                          </p>
                          <p className="text-xs font-bold text-white truncate">
                            {isHidden ? "Sealed Idea" : item.content}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-indigo-300 italic py-2">
                    Votes will populate top rankings here.
                  </p>
                )}
              </div>
            </div>

            {/* Live Activity Status Box */}
            <div className="mt-8 bg-indigo-800 p-4 rounded-2xl border border-indigo-700/60">
              <p className="text-[10px] font-black text-indigo-300 uppercase tracking-wider mb-1.5">
                Session Status
              </p>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-xs font-black text-white capitalize">
                  {session.status === "ideation"
                    ? "Live Submissions Enabled"
                    : session.status === "voting"
                    ? "Live Peer Voting Open"
                    : session.status === "results"
                    ? "Classroom Debrief Phase"
                    : "Activity Closed"}
                </span>
              </div>
            </div>

          </div>

        </aside>

      </main>

      {/* Projector Footer as in Design */}
      <footer className="bg-slate-800 text-white p-4 flex flex-col sm:flex-row justify-between items-center text-xs px-6 sm:px-8 gap-3 shadow-inner">
        <div className="flex flex-wrap gap-4 sm:gap-6 text-slate-300 text-xs">
          <span>Session PIN: <strong className="text-white font-mono">{session.code}</strong></span>
          <span>Challenge: <strong className="text-white">{session.businessName}</strong></span>
          <span className="hidden md:inline text-slate-400">• Real-time Sync Active</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onNavigateToResults}
            className="bg-slate-700 hover:bg-slate-600 px-3.5 py-1.5 rounded-xl font-bold uppercase text-[11px] transition-colors"
          >
            Debrief Podium
          </button>
          <button
            onClick={onOpenQrModal}
            className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-xl font-bold uppercase text-[11px] transition-colors"
          >
            Big QR Code
          </button>
        </div>
      </footer>

      {/* Spotlight / Discussion Modal */}
      {spotlightIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-10 max-w-3xl w-full shadow-2xl relative text-slate-900 border border-slate-200">
            
            <button
              onClick={() => setSpotlightIdea(null)}
              className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Category Banner */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-black uppercase tracking-wider px-3.5 py-1 rounded-full bg-blue-100 text-blue-700">
                {spotlightIdea.category}
              </span>
              <span className="text-xs text-slate-500 font-bold">
                By {spotlightIdea.isAnonymous ? "Anonymous Student" : spotlightIdea.authorName}
              </span>
            </div>

            {/* Idea Content */}
            <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-snug text-slate-900 mb-8">
              "{spotlightIdea.content}"
            </div>

            {/* Discussion Starter Box */}
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 mb-6">
              <div className="flex items-center gap-2 text-amber-800 text-xs font-black uppercase tracking-wider mb-2">
                <MessageSquareQuote className="w-4 h-4 text-amber-600" />
                Class Discussion Prompt
              </div>
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                How feasible is this proposal for {session.businessName}? What are the potential customer friction points or unit economics? How could we run a fast low-cost pilot?
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 text-indigo-950 font-black text-sm shadow-sm">
                  <ThumbsUp className="w-4 h-4 fill-indigo-950" />
                  <span>{spotlightIdea.votes} peer votes</span>
                </div>
              </div>

              <button
                onClick={() => setSpotlightIdea(null)}
                className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                Close Spotlight
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
