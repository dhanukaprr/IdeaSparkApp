import { useState } from "react";
import confetti from "canvas-confetti";
import {
  Trophy,
  Sparkles,
  Wrench,
  Flame,
  Bot,
  MessageSquare,
  BarChart3,
  Download,
  Copy,
  Check,
  RefreshCw,
  HelpCircle,
  Share2,
} from "lucide-react";
import { SessionData, IdeaCategory, CATEGORIES_CONFIG } from "../types";

interface ResultsViewProps {
  session: SessionData;
  onTriggerAiAnalysis: () => Promise<void>;
  isAnalyzingAi: boolean;
}

export function ResultsView({
  session,
  onTriggerAiAnalysis,
  isAnalyzingAi,
}: ResultsViewProps) {
  const [copied, setCopied] = useState(false);

  // Highest Voted Idea
  const sortedByVotes = [...session.ideas].sort((a, b) => b.votes - a.votes);
  const highestVoted = sortedByVotes[0];

  // Most Creative & Most Practical
  const aiEval = session.aiEvaluation;
  const mostCreative = session.ideas.find((i) => i.id === aiEval?.mostCreativeIdeaId) || sortedByVotes[1] || highestVoted;
  const mostPractical = session.ideas.find((i) => i.id === aiEval?.mostPracticalIdeaId) || sortedByVotes[2] || highestVoted;

  const handleCelebrate = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });
  };

  const handleCopySummary = () => {
    let text = `IDEA SPARK DEBRIEF — ${session.businessName}\n`;
    text += `Challenge: ${session.targetChallenge}\n`;
    text += `Total Ideas: ${session.ideas.length} | Participants: ${session.participantsCount}\n\n`;
    
    if (highestVoted) {
      text += `🏆 HIGHEST VOTED IDEA (${highestVoted.votes} votes):\n[${highestVoted.category}] ${highestVoted.content} (by ${highestVoted.authorName})\n\n`;
    }
    if (mostCreative) {
      text += `🌟 MOST CREATIVE IDEA:\n[${mostCreative.category}] ${mostCreative.content} (by ${mostCreative.authorName})\nReason: ${aiEval?.mostCreativeReason || "High novelty & brand identity"}\n\n`;
    }
    if (mostPractical) {
      text += `🛠️ MOST PRACTICAL IDEA:\n[${mostPractical.category}] ${mostPractical.content} (by ${mostPractical.authorName})\nReason: ${aiEval?.mostPracticalReason || "Immediate feasibility and low barrier to execution"}\n\n`;
    }
    if (aiEval?.discussionPrompts?.length) {
      text += `CLASS DISCUSSION QUESTIONS:\n`;
      aiEval.discussionPrompts.forEach((q, idx) => {
        text += `${idx + 1}. ${q}\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Ribbon */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/80 shadow-md">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider mb-2 border border-amber-200">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              Classroom Innovation Debrief
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Innovation Spectrum: <span className="text-blue-600">{session.businessName}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              Comparing Creativity, Feasibility, and Peer Resonance to spark discussion with the entrepreneur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleCelebrate}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              🎉 Confetti
            </button>

            <button
              onClick={handleCopySummary}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              {copied ? "Copied Report" : "Copy Report"}
            </button>

            <button
              onClick={onTriggerAiAnalysis}
              disabled={isAnalyzingAi || session.ideas.length === 0}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 disabled:opacity-50 hover:scale-105 active:scale-95"
            >
              <Bot className="w-4 h-4" />
              {isAnalyzingAi ? "Analyzing with Gemini..." : "Re-Analyze with Gemini AI"}
            </button>
          </div>
        </div>

        {/* 3 Core Highlight Awards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Award 1: Highest Voted Idea */}
          <div className="bg-white p-6 rounded-3xl border-t-8 border-amber-400 shadow-xl relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-amber-100 text-amber-800 shadow-sm">
                  <Flame className="w-6 h-6 text-amber-600 fill-amber-600" />
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  Classroom Favorite
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 mb-1">
                Highest-Voted Idea
              </h3>
              <p className="text-xs text-slate-500 mb-4 font-medium">
                The concept with the strongest immediate peer validation
              </p>

              {highestVoted ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <span className="inline-block text-[11px] font-black uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {highestVoted.category}
                  </span>
                  <p className="text-base font-bold text-slate-900 leading-snug">
                    "{highestVoted.content}"
                  </p>
                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-200 flex items-center justify-between font-medium">
                    <span>By {highestVoted.isAnonymous ? "Anonymous" : highestVoted.authorName}</span>
                    <strong className="text-amber-700 font-black">{highestVoted.votes} votes</strong>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No submissions yet.</p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
              💡 <strong>Debrief Question:</strong> Why did this idea resonate with so many peers? Is it because it's familiar or genuinely transformative?
            </div>
          </div>

          {/* Award 2: Most Creative Idea */}
          <div className="bg-white p-6 rounded-3xl border-t-8 border-purple-500 shadow-xl relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-purple-100 text-purple-700 shadow-sm">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  Novelty & Imagination
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 mb-1">
                Most Creative Idea
              </h3>
              <p className="text-xs text-slate-500 mb-4 font-medium">
                Breaks conventional industry assumptions and differentiates the brand
              </p>

              {mostCreative ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <span className="inline-block text-[11px] font-black uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    {mostCreative.category}
                  </span>
                  <p className="text-base font-bold text-slate-900 leading-snug">
                    "{mostCreative.content}"
                  </p>
                  {aiEval?.mostCreativeReason && (
                    <p className="text-xs text-purple-900 italic bg-purple-50 p-2.5 rounded-xl border border-purple-200 font-medium">
                      "{aiEval.mostCreativeReason}"
                    </p>
                  )}
                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-200 flex items-center justify-between font-medium">
                    <span>By {mostCreative.isAnonymous ? "Anonymous" : mostCreative.authorName}</span>
                    <span className="text-purple-700 font-black">{mostCreative.votes} votes</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No submissions yet.</p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
              💡 <strong>Debrief Question:</strong> What makes this truly out-of-the-box? What would it take to test this idea as a small low-cost prototype?
            </div>
          </div>

          {/* Award 3: Most Practical Idea */}
          <div className="bg-white p-6 rounded-3xl border-t-8 border-green-500 shadow-xl relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-green-100 text-green-700 shadow-sm">
                  <Wrench className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                  Execution & Feasibility
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 mb-1">
                Most Practical Idea
              </h3>
              <p className="text-xs text-slate-500 mb-4 font-medium">
                Lowest friction, highest execution certainty, and immediate quick-win ROI
              </p>

              {mostPractical ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <span className="inline-block text-[11px] font-black uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">
                    {mostPractical.category}
                  </span>
                  <p className="text-base font-bold text-slate-900 leading-snug">
                    "{mostPractical.content}"
                  </p>
                  {aiEval?.mostPracticalReason && (
                    <p className="text-xs text-green-900 italic bg-green-50 p-2.5 rounded-xl border border-green-200 font-medium">
                      "{aiEval.mostPracticalReason}"
                    </p>
                  )}
                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-200 flex items-center justify-between font-medium">
                    <span>By {mostPractical.isAnonymous ? "Anonymous" : mostPractical.authorName}</span>
                    <span className="text-green-700 font-black">{mostPractical.votes} votes</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No submissions yet.</p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
              💡 <strong>Debrief Question:</strong> Could the business implement this within the next 7 days? What resources are required?
            </div>
          </div>

        </div>

        {/* AI Debrief & Class Discussion Prompts */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/80 shadow-md space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-100 text-indigo-700 shadow-sm">
              <Bot className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Gemini AI Innovation Synthesis & Class Prompts
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Automated synthesis to help the lecturer lead a high-value discussion
              </p>
            </div>
          </div>

          {aiEval?.executiveSummary && (
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-sm text-slate-800 leading-relaxed font-medium">
              <strong className="text-blue-700 font-black">Executive Synthesis: </strong>
              {aiEval.executiveSummary}
            </div>
          )}

          {/* Discussion Questions */}
          {aiEval?.discussionPrompts && aiEval.discussionPrompts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                Prompts for the Room
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {aiEval.discussionPrompts.map((prompt, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center flex-shrink-0 text-xs shadow-sm">
                      {idx + 1}
                    </span>
                    <span className="font-medium">{prompt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Category Breakdown Matrix */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/80 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-black text-slate-900">
              Category Distribution
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(Object.keys(CATEGORIES_CONFIG) as IdeaCategory[]).map((cat) => {
              const meta = CATEGORIES_CONFIG[cat];
              const count = session.ideas.filter((i) => i.category === cat).length;
              const percent = session.ideas.length ? Math.round((count / session.ideas.length) * 100) : 0;

              return (
                <div key={cat} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="text-2xl mb-1">{meta.emoji}</div>
                  <div className="text-xs font-black text-slate-700 truncate">{meta.shortLabel}</div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xl font-black text-slate-900">{count}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{percent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
