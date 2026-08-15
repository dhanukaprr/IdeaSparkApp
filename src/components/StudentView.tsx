import { useState, useEffect, type FormEvent } from "react";
import {
  Send,
  Sparkles,
  ThumbsUp,
  User,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Vote,
  PlusCircle,
  ListFilter,
  EyeOff,
} from "lucide-react";
import { SessionData, IdeaCategory, CATEGORIES_CONFIG, IdeaItem } from "../types";
import { IdeaCard } from "./IdeaCard";

interface StudentViewProps {
  session: SessionData;
  onSubmitIdea: (data: {
    authorName: string;
    isAnonymous: boolean;
    category: IdeaCategory;
    content: string;
  }) => Promise<void>;
  onVoteIdea: (ideaId: string) => Promise<void>;
  onJoin: (name: string) => Promise<void>;
  participantName: string;
  isAnonymous: boolean;
  setIsAnonymous: (val: boolean) => void;
  setParticipantName: (name: string) => void;
  participantId: string;
  votesRemaining: number;
}

export function StudentView({
  session,
  onSubmitIdea,
  onVoteIdea,
  onJoin,
  participantName,
  isAnonymous,
  setIsAnonymous,
  setParticipantName,
  participantId,
  votesRemaining,
}: StudentViewProps) {
  const [hasJoined, setHasJoined] = useState(false);
  const [nameInput, setNameInput] = useState(participantName || "");
  const [selectedCategory, setSelectedCategory] = useState<IdeaCategory>("Product / Service");
  const [ideaContent, setIdeaContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [filterCategory, setFilterCategory] = useState<IdeaCategory | "all">("all");
  const [activeTab, setActiveTab] = useState<"submit" | "feed">("submit");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check if student joined before
  useEffect(() => {
    if (participantName || participantId) {
      setHasJoined(true);
    }
  }, [participantName, participantId]);

  const handleJoinSession = async (e: FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() && !isAnonymous) {
      setErrorMessage("Please enter your name or select Anonymous");
      return;
    }
    const finalName = isAnonymous ? "Anonymous" : nameInput.trim();
    setParticipantName(finalName);
    await onJoin(finalName);
    setHasJoined(true);
  };

  const handleSubmitIdea = async (e: FormEvent) => {
    e.preventDefault();
    if (!ideaContent.trim()) {
      setErrorMessage("Please write your idea before submitting.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      await onSubmitIdea({
        authorName: isAnonymous ? "Anonymous" : participantName || "Student",
        isAnonymous,
        category: selectedCategory,
        content: ideaContent.trim(),
      });
      setIdeaContent("");
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit idea. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter ideas for the voting feed
  const visibleIdeas = session.ideas.filter((i) => {
    if (filterCategory === "all") return true;
    return i.category === filterCategory;
  });

  // Calculate my submitted ideas
  const mySubmissions = session.ideas.filter((i) => i.authorId === participantId);

  // Category examples to guide students
  const categoryExamples: Record<IdeaCategory, string> = {
    "Product / Service": "e.g., Introduce an on-site honey-harvesting & beekeeping workshop for guests.",
    "Customer Experience": "e.g., Allow guests to customize breakfast hampers via WhatsApp before arriving.",
    "Marketing": "e.g., Send guests a shareable digital postcard with a 15% friend referral reward.",
    "Process": "e.g., Use QR-code room ordering with live prep tracking instead of telephone queues.",
    "Technology": "e.g., Smart room keys that reward energy conservation with local artisan perks.",
    "Business Model": "e.g., Midweek remote-work sanctuary pass with high-speed desk pods & wine tasting.",
  };

  // If student hasn't joined, show simple friendly join screen
  if (!hasJoined) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl border-t-8 border-blue-600 text-slate-900">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Sparkles className="w-7 h-7 text-amber-600" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              Session PIN: {session.code}
            </span>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 mt-3">
              {session.businessName}
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              No account needed. Enter your first name or join anonymously to start submitting ideas!
            </p>
          </div>

          <form onSubmit={handleJoinSession} className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Your First Name
              </label>
              <input
                type="text"
                value={nameInput}
                disabled={isAnonymous}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={isAnonymous ? "Joining Anonymously" : "e.g., Alex or Maya"}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:bg-slate-100 disabled:text-slate-400 font-medium"
              />
            </div>

            <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <input
                type="checkbox"
                id="anon-check"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-slate-300"
              />
              <label htmlFor="anon-check" className="text-xs font-bold text-slate-700 select-none cursor-pointer">
                Participate anonymously (hide my name on cards)
              </label>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg shadow-indigo-200 transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Join Innovation Wall
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 text-slate-900 pb-20">
      
      {/* Session Header Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 mb-6 shadow-sm border-2 border-slate-200/80 relative overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
            {session.businessName}
          </span>
          
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="flex items-center gap-1 font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-xl border border-indigo-100">
              <Vote className="w-3.5 h-3.5 text-indigo-600" />
              {votesRemaining} {votesRemaining === 1 ? "vote" : "votes"} left
            </span>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 mb-1">
          {session.targetChallenge}
        </h2>

        {session.businessDescription && (
          <p className="text-xs text-slate-600 line-clamp-2 mt-1">
            {session.businessDescription}
          </p>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Submitting as: <strong className="text-slate-800 font-bold">{isAnonymous ? "Anonymous" : participantName}</strong></span>
          </div>
          <button
            onClick={() => setHasJoined(false)}
            className="text-blue-600 font-bold hover:underline text-xs"
          >
            Change Name
          </button>
        </div>
      </div>

      {/* Sub-Navigation Switcher: Submit New Idea vs View & Vote */}
      <div className="flex items-center bg-slate-200/80 p-1 rounded-2xl mb-6 shadow-inner">
        <button
          onClick={() => setActiveTab("submit")}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === "submit"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <PlusCircle className="w-4 h-4 text-blue-600" />
          Submit an Idea
        </button>

        <button
          onClick={() => setActiveTab("feed")}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === "feed"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Vote className="w-4 h-4 text-indigo-600" />
          Live Ideas & Vote ({session.ideas.length})
        </button>
      </div>

      {/* TAB 1: SUBMIT IDEA FORM */}
      {activeTab === "submit" && (
        <form onSubmit={handleSubmitIdea} className="space-y-6 animate-in fade-in duration-150">
          
          {/* Step 1: Category Picker */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-black uppercase tracking-wider text-slate-800">
                1. Choose One Category
              </label>
              <span className="text-[11px] text-slate-500 font-bold">Pick best match</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(Object.keys(CATEGORIES_CONFIG) as IdeaCategory[]).map((catKey) => {
                const meta = CATEGORIES_CONFIG[catKey];
                const isSelected = selectedCategory === catKey;

                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setSelectedCategory(catKey)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500 shadow-sm text-blue-950"
                        : "bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="text-2xl mb-1">{meta.emoji}</div>
                    <div className="font-bold text-xs leading-tight">{meta.name}</div>
                  </button>
                );
              })}
            </div>

            {/* Helper explanation for selected category */}
            <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 font-bold">{selectedCategory}: </strong>
                <span>{CATEGORIES_CONFIG[selectedCategory].description}</span>
                <p className="text-[11px] text-blue-700 mt-1 font-medium italic">
                  {categoryExamples[selectedCategory]}
                </p>
              </div>
            </div>
          </div>

          {/* Step 2: Idea Content Input */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-800">
                2. Your Improvement Idea
              </label>
              <span className="text-xs text-slate-400 font-mono">{ideaContent.length} chars</span>
            </div>

            <textarea
              rows={4}
              value={ideaContent}
              onChange={(e) => setIdeaContent(e.target.value)}
              placeholder="Type your idea clearly in 1 or 2 concise sentences..."
              className="w-full p-4 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm leading-relaxed"
            />

            {errorMessage && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {submitSuccess && (
              <div className="mt-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in zoom-in-95">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Idea submitted live! It is now on the classroom innovation wall.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !ideaContent.trim()}
              className="w-full mt-4 py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-sm shadow-lg shadow-indigo-200 transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? "Submitting..." : "Submit Idea to Live Wall"}
            </button>
          </div>

          {/* My Submissions list if any */}
          {mySubmissions.length > 0 && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
                My Submissions ({mySubmissions.length})
              </h3>
              <div className="space-y-2.5">
                {mySubmissions.map((idea) => (
                  <div
                    key={idea.id}
                    className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="flex-1">
                      <span className="font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded-md text-[10px] mr-2">
                        {idea.category}
                      </span>
                      <span className="text-slate-900 font-medium">{idea.content}</span>
                    </div>
                    <div className="flex items-center gap-1 font-black text-slate-800 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                      <ThumbsUp className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span>{idea.votes}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </form>
      )}

      {/* TAB 2: LIVE VOTING FEED */}
      {activeTab === "feed" && (
        <div className="space-y-4 animate-in fade-in duration-150">
          
          {/* Category Filter bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setFilterCategory("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                filterCategory === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              All ({session.ideas.length})
            </button>

            {(Object.keys(CATEGORIES_CONFIG) as IdeaCategory[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                  filterCategory === cat
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200"
                }`}
              >
                {CATEGORIES_CONFIG[cat].emoji} {CATEGORIES_CONFIG[cat].shortLabel}
              </button>
            ))}
          </div>

          {/* Voting status bar */}
          <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-indigo-900 font-bold">
              <Vote className="w-4 h-4 text-indigo-600" />
              <span>Tap any card to vote. You have <strong>{votesRemaining}</strong> votes remaining.</span>
            </div>
          </div>

          {/* Blind brainstorm alert */}
          {session.hideSubmissionsUntilReveal && !session.isRevealed && (
            <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 text-slate-900 text-center">
              <EyeOff className="w-6 h-6 text-amber-600 mx-auto mb-1.5" />
              <p className="text-xs font-black uppercase tracking-wider text-amber-800">Peer ideas sealed until reveal</p>
              <p className="text-xs text-slate-600 mt-1">Submit your ideas freely! Voting opens once all cards are revealed on the projector.</p>
            </div>
          )}

          {/* Idea Cards List */}
          {visibleIdeas.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <ListFilter className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No ideas in this category yet</p>
              <button
                onClick={() => setActiveTab("submit")}
                className="mt-3 text-xs font-black text-blue-600 hover:underline"
              >
                Be the first to submit one →
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {visibleIdeas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  currentUserId={participantId}
                  canVote={session.isRevealed}
                  votesRemaining={votesRemaining}
                  onVote={onVoteIdea}
                  isHidden={session.hideSubmissionsUntilReveal && !session.isRevealed}
                />
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
