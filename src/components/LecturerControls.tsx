import { useState, type FormEvent } from "react";
import {
  PlusCircle,
  Play,
  RotateCcw,
  Sparkles,
  Eye,
  EyeOff,
  Vote,
  Award,
  Download,
  Trash2,
  Settings,
  CheckCircle2,
  AlertTriangle,
  Building,
  HelpCircle,
} from "lucide-react";
import { SessionData } from "../types";

interface LecturerControlsProps {
  session: SessionData;
  onCreateSession: (params: {
    businessName: string;
    businessDescription: string;
    targetChallenge: string;
    hideSubmissionsUntilReveal: boolean;
    maxVotesPerUser: number;
  }) => Promise<void>;
  onUpdateStatus: (status: "ideation" | "voting" | "results" | "closed") => Promise<void>;
  onToggleReveal: (isRevealed?: boolean, hideSubmissionsUntilReveal?: boolean) => Promise<void>;
  onSeedDemo: () => Promise<void>;
  onClearIdeas: () => Promise<void>;
  onNavigateToTab: (tab: "projector" | "student" | "controls" | "results") => void;
}

export function LecturerControls({
  session,
  onCreateSession,
  onUpdateStatus,
  onToggleReveal,
  onSeedDemo,
  onClearIdeas,
  onNavigateToTab,
}: LecturerControlsProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [targetChallenge, setTargetChallenge] = useState("How could we improve this product/service?");
  const [hideUntilReveal, setHideUntilReveal] = useState(true);
  const [maxVotes, setMaxVotes] = useState(3);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Business presets
  const presets = [
    {
      name: "Bumblebee Hotel",
      desc: "A boutique 40-room seaside eco-hotel known for botanical gardens and artisan breakfast, aiming to improve guest satisfaction, direct bookings, and modern sustainability.",
      challenge: "How could we improve this product/service?",
    },
    {
      name: "EcoBrew Coffee Roasters",
      desc: "A zero-waste specialty coffee chain struggling with long morning rush queues and low customer loyalty app adoption.",
      challenge: "How could we improve this product/service and customer flow?",
    },
    {
      name: "UrbanRide Micro-Mobility",
      desc: "An e-scooter and e-bike sharing company facing parking clutter, high battery swap logistics costs, and winter rider dropoff.",
      challenge: "How could we improve this business model and user experience?",
    },
    {
      name: "SmartFit Gyms",
      desc: "A 24/7 membership gym with high member drop-off after 60 days and underutilized off-peak afternoon hours.",
      challenge: "How could we improve member retention and off-peak engagement?",
    },
  ];

  const handleSelectPreset = (preset: typeof presets[0]) => {
    setBusinessName(preset.name);
    setBusinessDescription(preset.desc);
    setTargetChallenge(preset.challenge);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!businessName.trim()) return;

    try {
      setIsCreating(true);
      await onCreateSession({
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        targetChallenge: targetChallenge.trim(),
        hideSubmissionsUntilReveal: hideUntilReveal,
        maxVotesPerUser: maxVotes,
      });
      setShowCreateModal(false);
      setStatusMessage("New session created successfully!");
      setTimeout(() => setStatusMessage(null), 3000);
      onNavigateToTab("projector");
    } catch (err: any) {
      alert(err.message || "Failed to create session");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDownloadCsv = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category,Idea Content,Author,Votes,Date\n";

    session.ideas.forEach((idea) => {
      const row = [
        `"${idea.category}"`,
        `"${idea.content.replace(/"/g, '""')}"`,
        `"${idea.authorName}"`,
        idea.votes,
        `"${new Date(idea.createdAt).toISOString()}"`,
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `IdeaSpark_${session.businessName.replace(/\s+/g, "_")}_Ideas.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-slate-900 font-sans">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/80 shadow-md">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider mb-2">
            <Building className="w-3.5 h-3.5" />
            Instructor Dashboard
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Session Controls
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Active Session: <strong className="text-blue-600 font-bold">{session.businessName}</strong> (PIN: <span className="font-mono font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">{session.code}</span>)
          </p>
        </div>

        <button
          onClick={() => {
            setBusinessName("");
            setBusinessDescription("");
            setShowCreateModal(true);
          }}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Business Session
        </button>
      </div>

      {statusMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in zoom-in-95">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Workflow Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Step 1: Session Phase Management */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-blue-600 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Play className="w-5 h-5 text-blue-600" />
            <span>1. Activity Phases</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Guide the class through ideation, voting, and the final results debrief.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onUpdateStatus("ideation")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                session.status === "ideation"
                  ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500 text-blue-950 font-black shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="text-xs font-black mb-0.5">✍️ 1. Ideation</div>
              <div className="text-[10px] text-slate-500 font-medium">Students submit ideas</div>
            </button>

            <button
              onClick={() => onUpdateStatus("voting")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                session.status === "voting"
                  ? "bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500 text-indigo-950 font-black shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="text-xs font-black mb-0.5">🗳️ 2. Voting</div>
              <div className="text-[10px] text-slate-500 font-medium">Vote on top 3 ideas</div>
            </button>

            <button
              onClick={() => {
                onUpdateStatus("results");
                onNavigateToTab("results");
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                session.status === "results"
                  ? "bg-amber-50 border-amber-400 ring-2 ring-amber-400 text-amber-950 font-black shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="text-xs font-black mb-0.5">🏆 3. Results</div>
              <div className="text-[10px] text-slate-500 font-medium">Creativity vs Feasibility</div>
            </button>

            <button
              onClick={() => onUpdateStatus("closed")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                session.status === "closed"
                  ? "bg-slate-800 text-white font-black shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <div className="text-xs font-black mb-0.5">🔒 4. Close Activity</div>
              <div className="text-[10px] text-slate-500 font-medium">Lock all submissions</div>
            </button>
          </div>
        </div>

        {/* Step 2: Blind Brainstorming / Reveal Ideas */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-purple-500 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Eye className="w-5 h-5 text-purple-600" />
            <span>2. Blind Brainstorming & Reveal</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Prevent peer-anchoring bias by hiding cards until you are ready to reveal them simultaneously.
          </p>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Submissions Status:</span>
              <span className={`text-xs font-black px-3 py-1 rounded-full ${
                session.isRevealed
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}>
                {session.isRevealed ? "Visible to Class" : "Hidden (Sealed)"}
              </span>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => onToggleReveal(!session.isRevealed)}
                className={`flex-1 py-3 px-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all ${
                  session.isRevealed
                    ? "bg-slate-200 hover:bg-slate-300 text-slate-800"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200"
                }`}
              >
                {session.isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {session.isRevealed ? "Hide Cards Again" : "✨ Reveal All Ideas Now"}
              </button>
            </div>
          </div>
        </div>

        {/* Step 3: Quick Demo & Testing */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-amber-400 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>3. Fast Classroom Testing</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Testing alone or presenting a demo? Populate the wall with realistic student brainstorm submissions with 1 click.
          </p>

          <button
            onClick={onSeedDemo}
            className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Seed 6 Sample Student Ideas ({session.businessName})
          </button>
        </div>

        {/* Step 4: Export & Reset */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-green-500 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Settings className="w-5 h-5 text-green-600" />
            <span>4. Export & Session Data</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Download student submissions as a spreadsheet or clear the wall.
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleDownloadCsv}
              disabled={session.ideas.length === 0}
              className="flex-1 py-3 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 border border-slate-200 disabled:opacity-50 transition-colors"
            >
              <Download className="w-4 h-4 text-slate-600" />
              Download CSV ({session.ideas.length})
            </button>

            {confirmClear ? (
              <button
                onClick={() => {
                  onClearIdeas();
                  setConfirmClear(false);
                }}
                className="py-3 px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors"
              >
                Confirm Clear?
              </button>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                disabled={session.ideas.length === 0}
                className="py-3 px-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 border border-rose-200 disabled:opacity-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear Ideas
              </button>
            )}
          </div>
        </div>

      </div>

      {/* CREATE NEW SESSION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-t-8 border-blue-600 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-slate-950">
                Create Innovation Session
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Quick Presets */}
            <div className="mb-5">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-2">
                Quick Select Example Case Study:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className="p-3 text-left rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/60 text-xs transition-colors"
                  >
                    <strong className="text-slate-900 block font-bold">{p.name}</strong>
                    <span className="text-[10px] text-slate-500 line-clamp-1">{p.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Business / Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Bumblebee Hotel"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Brief Context / Description
                </label>
                <textarea
                  rows={2}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="e.g., A boutique 40-room seaside hotel looking to improve direct bookings..."
                  className="w-full px-4 py-2 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Target Challenge Prompt
                </label>
                <input
                  type="text"
                  value={targetChallenge}
                  onChange={(e) => setTargetChallenge(e.target.value)}
                  placeholder="How could we improve this product/service?"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                />
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                <input
                  type="checkbox"
                  id="hide-check"
                  checked={hideUntilReveal}
                  onChange={(e) => setHideUntilReveal(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-slate-300"
                />
                <label htmlFor="hide-check" className="text-xs text-slate-800 select-none cursor-pointer">
                  <strong>Hide submissions until reveal</strong> (Recommended: enables blind brainstorming without peer-bias)
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-black text-slate-700">Max Votes / Student:</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxVotes}
                    onChange={(e) => setMaxVotes(Number(e.target.value) || 3)}
                    className="w-16 px-2 py-1 rounded-xl border border-slate-300 text-sm text-center font-black"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || !businessName.trim()}
                    className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-lg shadow-indigo-200 disabled:opacity-50"
                  >
                    {isCreating ? "Creating..." : "Start Activity"}
                  </button>
                </div>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
