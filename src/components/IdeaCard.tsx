import React from "react";
import { motion } from "motion/react";
import { ThumbsUp, User, Lock, Maximize2, Sparkles } from "lucide-react";
import { IdeaItem, CATEGORIES_CONFIG } from "../types";

export interface IdeaCardProps {
  key?: React.Key;
  idea: IdeaItem;
  rank?: number;
  currentUserId?: string;
  isHost?: boolean;
  canVote?: boolean;
  votesRemaining?: number;
  onVote?: (ideaId: string) => void;
  onSpotlight?: (idea: IdeaItem) => void;
  isHidden?: boolean;
  highlightCategory?: string | null;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  rank,
  currentUserId,
  isHost = false,
  canVote = false,
  votesRemaining = 0,
  onVote,
  onSpotlight,
  isHidden = false,
}) => {
  const categoryConfig = CATEGORIES_CONFIG[idea.category] || {
    name: idea.category,
    emoji: "💡",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    badgeBg: "bg-blue-100 text-blue-700 border-transparent",
  };

  const hasVoted = currentUserId ? idea.voterIds.includes(currentUserId) : false;

  const formatTime = (timestamp: number) => {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={`group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl transition-all duration-200 ${
        isHidden
          ? "bg-white/70 border-2 border-dashed border-slate-300 shadow-sm text-slate-400"
          : "bg-white border-2 border-transparent hover:border-blue-400 shadow-sm hover:shadow-md"
      }`}
    >
      {/* Top Header: Category Pill & Rank/Spotlight */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <span
            className={`px-3 py-1 text-xs font-black uppercase tracking-wide rounded-full inline-flex items-center gap-1.5 ${
              isHidden
                ? "bg-slate-100 text-slate-500"
                : categoryConfig.badgeBg
            }`}
          >
            <span>{categoryConfig.emoji}</span>
            <span>{categoryConfig.name}</span>
          </span>

          <div className="flex items-center gap-2">
            {rank && rank <= 3 && !isHidden && (
              <span
                className={`text-xs font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm ${
                  rank === 1
                    ? "bg-amber-400 text-indigo-950"
                    : rank === 2
                    ? "bg-slate-200 text-slate-800"
                    : "bg-pink-300 text-pink-950"
                }`}
              >
                #{rank}
              </span>
            )}

            {/* Vote Count Badge */}
            <div className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-xl">
              <span className="text-xs font-black text-slate-800">
                {idea.votes > 5 ? "🔥" : "👍"} {idea.votes}
              </span>
            </div>

            {onSpotlight && !isHidden && (
              <button
                onClick={() => onSpotlight(idea)}
                title="Spotlight Idea for Class Discussion"
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Card Body */}
        {isHidden ? (
          <div className="py-6 text-center">
            <div className="w-10 h-10 mx-auto rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mb-2 shadow-sm">
              <Lock className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-600">
              Idea submitted & sealed
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Will appear live when revealed by lecturer
            </p>
          </div>
        ) : (
          <p className="text-base sm:text-lg font-medium text-slate-900 leading-snug tracking-tight whitespace-pre-wrap break-words">
            {idea.content}
          </p>
        )}
      </div>

      {/* Bottom Footer: Author Info & Vote Action */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <p className="text-sm text-slate-400 font-bold truncate max-w-[160px] sm:max-w-[200px]">
          — {isHidden ? "Anonymous Student" : idea.isAnonymous ? "Anon" : idea.authorName}
        </p>

        {/* Voting button if in voting mode */}
        {canVote && onVote && !isHidden && (
          <button
            onClick={() => onVote(idea.id)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 ${
              hasVoted
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : votesRemaining > 0
                ? "bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200"
                : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
            }`}
            title={
              hasVoted
                ? "Click to remove your vote"
                : votesRemaining > 0
                ? `Vote for this idea (${votesRemaining} votes left)`
                : "No votes remaining (unvote another idea first)"
            }
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${hasVoted ? "fill-white" : ""}`} />
            <span>{hasVoted ? "Voted" : "Vote"}</span>
          </button>
        )}
      </div>
    </motion.div>
  );
};
