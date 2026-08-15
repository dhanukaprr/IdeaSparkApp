import { useState, useEffect, type FormEvent } from "react";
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
  Edit3,
  Check,
  Lock,
  ArrowRight,
  RefreshCw,
  FolderOpen,
  Briefcase,
  Layers,
} from "lucide-react";
import { SessionData, BusinessItem } from "../types";
import {
  fetchBusinesses,
  saveBusiness,
  deleteBusiness,
  updateActiveBusiness,
  switchSessionBusiness,
} from "../lib/api";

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
  onLockInstructor: () => void;
}

export function LecturerControls({
  session,
  onCreateSession,
  onUpdateStatus,
  onToggleReveal,
  onSeedDemo,
  onClearIdeas,
  onNavigateToTab,
  onLockInstructor,
}: LecturerControlsProps) {
  // Business Catalog state
  const [businesses, setBusinesses] = useState<BusinessItem[]>([]);
  const [isLoadingBusinesses, setIsLoadingBusinesses] = useState(false);
  
  // Modals state
  const [showAddBusinessModal, setShowAddBusinessModal] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessItem | null>(null);
  const [showEditActiveModal, setShowEditActiveModal] = useState(false);
  const [showSwitchPromptModal, setShowSwitchPromptModal] = useState<BusinessItem | null>(null);
  
  // Form fields
  const [bizName, setBizName] = useState("");
  const [bizDesc, setBizDesc] = useState("");
  const [bizChallenge, setBizChallenge] = useState("How could we improve this product/service?");
  const [bizIndustry, setBizIndustry] = useState("General Business");

  // Active business edit fields
  const [editActiveName, setEditActiveName] = useState(session.businessName);
  const [editActiveDesc, setEditActiveDesc] = useState(session.businessDescription);
  const [editActiveChallenge, setEditActiveChallenge] = useState(session.targetChallenge);

  const [isSaving, setIsSaving] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Load business catalog from Firestore on mount
  const loadBusinesses = async () => {
    try {
      setIsLoadingBusinesses(true);
      const list = await fetchBusinesses();
      setBusinesses(list);
    } catch (err) {
      console.error("Failed to fetch businesses", err);
    } finally {
      setIsLoadingBusinesses(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  // Synchronize active fields when session changes
  useEffect(() => {
    setEditActiveName(session.businessName);
    setEditActiveDesc(session.businessDescription);
    setEditActiveChallenge(session.targetChallenge);
  }, [session.businessName, session.businessDescription, session.targetChallenge]);

  // Handle Save / Add Business in Catalog
  const handleSaveBusinessSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!bizName.trim()) return;

    try {
      setIsSaving(true);
      const saved = await saveBusiness({
        id: editingBusiness ? editingBusiness.id : undefined,
        name: bizName.trim(),
        description: bizDesc.trim(),
        challenge: bizChallenge.trim() || "How could we improve this product/service?",
        industry: bizIndustry.trim() || "General Business",
      });

      await loadBusinesses();
      setShowAddBusinessModal(false);
      setEditingBusiness(null);
      setBizName("");
      setBizDesc("");
      setBizChallenge("How could we improve this product/service?");
      
      setStatusMessage(`Business "${saved.name}" saved to catalog.`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to save business");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete Business from Catalog
  const handleDeleteBusiness = async (id: string) => {
    try {
      await deleteBusiness(id);
      setBusinesses((prev) => prev.filter((b) => b.id !== id));
      setConfirmDeleteId(null);
      setStatusMessage("Business removed from catalog.");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to delete business");
    }
  };

  // Handle Direct Update of Active Business in Live Session
  const handleUpdateActiveBusinessSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editActiveName.trim()) return;

    try {
      setIsSaving(true);
      await updateActiveBusiness(session.code, {
        businessName: editActiveName.trim(),
        businessDescription: editActiveDesc.trim(),
        targetChallenge: editActiveChallenge.trim(),
      });

      setShowEditActiveModal(false);
      setStatusMessage("Live session business details updated in real time!");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to update business");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Switching Active Session to another Business
  const handleSwitchToBusiness = async (biz: BusinessItem, clearExistingIdeas: boolean) => {
    try {
      setIsSaving(true);
      await switchSessionBusiness(session.code, biz, clearExistingIdeas);
      setShowSwitchPromptModal(null);
      setStatusMessage(`Active session switched to "${biz.name}"!`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to switch business");
    } finally {
      setIsSaving(false);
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
    <div className="max-w-5xl mx-auto px-4 py-8 text-slate-900 font-sans">
      
      {/* Top Banner with Lock & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200/80 shadow-md">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-2 border border-emerald-200">
            <Check className="w-3.5 h-3.5" />
            Instructor Mode (Authorized)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Instructor Controls & Case Studies
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Manage live workshop phases, customize case studies, and control student interactions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingBusiness(null);
              setBizName("");
              setBizDesc("");
              setBizChallenge("How could we improve this product/service?");
              setBizIndustry("General Business");
              setShowAddBusinessModal(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md shadow-indigo-200 flex items-center justify-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Add New Case Study
          </button>

          <button
            onClick={onLockInstructor}
            className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-bold text-xs border border-slate-200 transition-colors flex items-center gap-1.5"
            title="Lock Instructor Controls"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            Lock
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-sm animate-in zoom-in-95">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* ACTIVE CASE STUDY HIGHLIGHT & EDIT SECTION */}
      <div className="mb-8 bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Building className="w-48 h-48" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Currently Active Live Case Study
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2 flex-wrap">
              <span>{session.businessName}</span>
              <span className="text-xs font-mono font-bold bg-slate-800 text-indigo-300 px-2.5 py-1 rounded-lg border border-slate-700">
                PIN: {session.code}
              </span>
            </h2>

            {session.businessDescription && (
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                {session.businessDescription}
              </p>
            )}

            <div className="pt-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 mb-1">
                Target Innovation Challenge:
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-sm font-semibold text-white">
                💡 {session.targetChallenge}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 flex-shrink-0">
            <button
              onClick={() => {
                setEditActiveName(session.businessName);
                setEditActiveDesc(session.businessDescription);
                setEditActiveChallenge(session.targetChallenge);
                setShowEditActiveModal(true);
              }}
              className="px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-indigo-600" />
              Edit Live Business Details
            </button>

            <button
              onClick={() => onNavigateToTab("projector")}
              className="px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md shadow-indigo-900/50 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span>View On Projector Wall</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CASE STUDIES LIBRARY (ADD / REMOVE / EDIT / SWITCH) */}
      <div className="mb-10 bg-white p-6 sm:p-8 rounded-3xl border-2 border-slate-200 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-black text-lg">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              <span>Case Studies Library</span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Create, edit, remove, or switch case studies for your classroom workshop.
            </p>
          </div>

          <button
            onClick={() => {
              setEditingBusiness(null);
              setBizName("");
              setBizDesc("");
              setBizChallenge("How could we improve this product/service?");
              setBizIndustry("General Business");
              setShowAddBusinessModal(true);
            }}
            className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-indigo-50 text-slate-800 hover:text-indigo-900 font-bold text-xs border border-slate-200 transition-colors flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4 text-indigo-600" />
            Add Custom Business
          </button>
        </div>

        {/* Business Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {businesses.map((biz) => {
            const isCurrentlyActive = session.businessName.toLowerCase() === biz.name.toLowerCase();

            return (
              <div
                key={biz.id}
                className={`p-5 rounded-3xl border-2 transition-all flex flex-col justify-between ${
                  isCurrentlyActive
                    ? "bg-indigo-50/70 border-indigo-500 shadow-md ring-2 ring-indigo-200"
                    : "bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {biz.industry || "Business"}
                    </span>

                    {isCurrentlyActive ? (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-600 text-white flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Active
                      </span>
                    ) : null}
                  </div>

                  <h3 className="text-base font-black text-slate-900 mb-1">
                    {biz.name}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-3 leading-relaxed">
                    {biz.description}
                  </p>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 text-[11px] font-medium text-slate-700 mb-4 line-clamp-2">
                    🎯 {biz.challenge}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                  {isCurrentlyActive ? (
                    <span className="text-xs font-black text-indigo-700 py-1.5 px-3 bg-white rounded-xl border border-indigo-200">
                      Live on Wall
                    </span>
                  ) : (
                    <button
                      onClick={() => setShowSwitchPromptModal(biz)}
                      className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs transition-colors shadow-sm"
                    >
                      🚀 Activate
                    </button>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingBusiness(biz);
                        setBizName(biz.name);
                        setBizDesc(biz.description);
                        setBizChallenge(biz.challenge);
                        setBizIndustry(biz.industry || "General Business");
                        setShowAddBusinessModal(true);
                      }}
                      className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors"
                      title="Edit Case Study Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {confirmDeleteId === biz.id ? (
                      <button
                        onClick={() => handleDeleteBusiness(biz.id)}
                        className="py-1.5 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] transition-colors"
                      >
                        Delete?
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(biz.id)}
                        className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors"
                        title="Remove from Catalog"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* WORKSHOP FLOW & FACILITATION CONTROLS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Step 1: Session Phase Management */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-blue-600 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Play className="w-5 h-5 text-blue-600" />
            <span>1. Workshop Phases</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Guide the class systematically through ideation, voting, and the final results debrief.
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
              <div className="text-[10px] text-slate-500 font-medium">Vote on top ideas</div>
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
              <div className="text-[10px] text-slate-500 font-medium">Creativity matrix & AI</div>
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
                {session.isRevealed ? "Hide Cards Again" : "✨ Reveal All Ideas to Class"}
              </button>
            </div>
          </div>
        </div>

        {/* Step 3: Fast Classroom Testing */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-amber-400 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>3. Fast Classroom Demo</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Populate the wall with realistic brainstorm submissions across all 6 business categories.
          </p>

          <button
            onClick={onSeedDemo}
            className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-2 shadow transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Seed Sample Student Ideas ({session.businessName})
          </button>
        </div>

        {/* Step 4: Export & Clear */}
        <div className="bg-white p-6 rounded-3xl border-t-8 border-green-500 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Settings className="w-5 h-5 text-green-600" />
            <span>4. Export & Clear Data</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Download student submissions as a spreadsheet or clear the wall for a new round.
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
                Confirm Clear Wall?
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

      {/* MODAL 1: ADD / EDIT BUSINESS IN CATALOG */}
      {showAddBusinessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-t-8 border-indigo-600 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-slate-950">
                  {editingBusiness ? "Edit Case Study" : "Add New Business Case Study"}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Save this case study to your catalog for current or future classroom workshops.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAddBusinessModal(false);
                  setEditingBusiness(null);
                }}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBusinessSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Business / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="e.g. EcoBrew Coffee Roasters, UrbanRide, Tesla, Local Bakery"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Industry / Sector
                </label>
                <input
                  type="text"
                  value={bizIndustry}
                  onChange={(e) => setBizIndustry(e.target.value)}
                  placeholder="e.g. Food & Beverage, Hospitality, Health & Fitness, Mobility"
                  className="w-full px-4 py-2 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Business Context & Background
                </label>
                <textarea
                  rows={3}
                  value={bizDesc}
                  onChange={(e) => setBizDesc(e.target.value)}
                  placeholder="Describe the company, its current challenges, customer pain points, and business context..."
                  className="w-full px-4 py-2 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Target Challenge Prompt (Question for Students)
                </label>
                <input
                  type="text"
                  value={bizChallenge}
                  onChange={(e) => setBizChallenge(e.target.value)}
                  placeholder="How could we improve this product/service?"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddBusinessModal(false);
                    setEditingBusiness(null);
                  }}
                  className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !bizName.trim()}
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-lg shadow-indigo-200 disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : editingBusiness ? "Save Changes" : "Add to Catalog"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL 2: EDIT ACTIVE BUSINESS DIRECTLY */}
      {showEditActiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-t-8 border-amber-400 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-slate-950">
                  Edit Current Live Business Details
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Updates will instantly synchronize on the Projector Wall and all connected student phones.
                </p>
              </div>
              <button
                onClick={() => setShowEditActiveModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateActiveBusinessSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Business / Brand Name *
                </label>
                <input
                  type="text"
                  required
                  value={editActiveName}
                  onChange={(e) => setEditActiveName(e.target.value)}
                  placeholder="e.g. Bumblebee Hotel"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-amber-400 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Context / Description
                </label>
                <textarea
                  rows={3}
                  value={editActiveDesc}
                  onChange={(e) => setEditActiveDesc(e.target.value)}
                  placeholder="Briefly describe the business..."
                  className="w-full px-4 py-2 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-amber-400 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1">
                  Target Challenge Prompt
                </label>
                <input
                  type="text"
                  value={editActiveChallenge}
                  onChange={(e) => setEditActiveChallenge(e.target.value)}
                  placeholder="How could we improve this product/service?"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-amber-400 text-sm font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowEditActiveModal(false)}
                  className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !editActiveName.trim()}
                  className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-lg shadow-amber-200 disabled:opacity-50"
                >
                  {isSaving ? "Updating Live..." : "Apply Live Changes"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL 3: SWITCH BUSINESS CONFIRMATION */}
      {showSwitchPromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-t-8 border-indigo-600 text-center">
            
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto mb-3">
              <Briefcase className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-black text-slate-950 mb-1">
              Switch Active Case Study
            </h2>
            <p className="text-xs text-slate-500 mb-6 font-medium">
              Activate <strong className="text-indigo-600 font-bold">{showSwitchPromptModal.name}</strong> as the current case study for the classroom.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleSwitchToBusiness(showSwitchPromptModal, true)}
                className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition-colors"
              >
                🚀 Switch & Start Fresh (Clear Prior Submissions)
              </button>

              <button
                onClick={() => handleSwitchToBusiness(showSwitchPromptModal, false)}
                className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
              >
                Switch & Keep Existing Submissions
              </button>

              <button
                onClick={() => setShowSwitchPromptModal(null)}
                className="w-full py-2 text-slate-400 hover:text-slate-600 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
