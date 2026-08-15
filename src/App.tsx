import { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { ProjectorWall } from "./components/ProjectorWall";
import { StudentView } from "./components/StudentView";
import { ResultsView } from "./components/ResultsView";
import { LecturerControls } from "./components/LecturerControls";
import { QrCodeModal } from "./components/QrCodeModal";
import { InstructorPinModal } from "./components/InstructorPinModal";
import {
  fetchSession,
  createSession,
  joinSession,
  submitIdea,
  toggleVote,
  toggleReveal,
  updateSessionStatus,
  seedDemoIdeas,
  clearAllIdeas,
  triggerAiAnalysis,
  subscribeToSession,
} from "./lib/api";
import { SessionData, IdeaCategory } from "./types";
import { Loader2 } from "lucide-react";

export default function App() {
  const [session, setSession] = useState<SessionData | null>(null);
  const [currentTab, setCurrentTab] = useState<"projector" | "student" | "controls" | "results">("projector");
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  // Instructor authentication state (PIN 666754)
  const [isInstructorUnlocked, setIsInstructorUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem("ideaspark_instructor_unlocked") === "true";
  });

  // Participant state
  const [participantId, setParticipantId] = useState<string>(() => {
    return localStorage.getItem("ideaspark_pid") || `student_${Math.random().toString(36).substring(2, 9)}`;
  });
  const [participantName, setParticipantName] = useState<string>(() => {
    return localStorage.getItem("ideaspark_name") || "";
  });
  const [isAnonymous, setIsAnonymous] = useState<boolean>(() => {
    return localStorage.getItem("ideaspark_anon") === "true";
  });
  const [votesRemaining, setVotesRemaining] = useState<number>(3);

  // Parse URL query parameter for session join and tab
  const getSessionCodeFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get("session") || "BEE42";
  };

  // Save participant info in localStorage
  useEffect(() => {
    if (participantId) localStorage.setItem("ideaspark_pid", participantId);
    if (participantName) localStorage.setItem("ideaspark_name", participantName);
    localStorage.setItem("ideaspark_anon", String(isAnonymous));
  }, [participantId, participantName, isAnonymous]);

  // Initial fetch and Firestore subscription
  const loadSession = useCallback(async (code: string) => {
    try {
      setIsLoading(true);
      const data = await fetchSession(code);
      setSession(data);

      // Check current user votes remaining
      if (data && participantId) {
        const userVotesUsed = data.ideas.reduce((acc, curr) => {
          return acc + (curr.voterIds.includes(participantId) ? 1 : 0);
        }, 0);
        setVotesRemaining(Math.max(0, data.maxVotesPerUser - userVotesUsed));
      }
    } catch (err) {
      console.error("Failed to load session:", err);
    } finally {
      setIsLoading(false);
    }
  }, [participantId]);

  useEffect(() => {
    const code = getSessionCodeFromUrl();
    loadSession(code);

    // Subscribe to Firestore real-time stream
    const unsubscribe = subscribeToSession(code, (updatedSession) => {
      setSession(updatedSession);
      if (participantId) {
        const userVotesUsed = updatedSession.ideas.reduce((acc, curr) => {
          return acc + (curr.voterIds.includes(participantId) ? 1 : 0);
        }, 0);
        setVotesRemaining(Math.max(0, updatedSession.maxVotesPerUser - userVotesUsed));
      }
    });

    // Detect mobile device or parameter to default to student view
    const params = new URLSearchParams(window.location.search);
    if (params.get("view") === "student" || (params.has("session") && window.innerWidth < 768)) {
      setCurrentTab("student");
    }

    return () => {
      unsubscribe();
    };
  }, [loadSession, participantId]);

  // Tab Navigation with Instructor PIN Guard
  const handleTabChange = (targetTab: "projector" | "student" | "controls" | "results") => {
    if (targetTab === "controls") {
      if (!isInstructorUnlocked) {
        setIsPinModalOpen(true);
        return;
      }
    }
    setCurrentTab(targetTab);
  };

  const handleUnlockSuccess = () => {
    setIsInstructorUnlocked(true);
    sessionStorage.setItem("ideaspark_instructor_unlocked", "true");
    setIsPinModalOpen(false);
    setCurrentTab("controls");
  };

  const handleLockInstructor = () => {
    setIsInstructorUnlocked(false);
    sessionStorage.removeItem("ideaspark_instructor_unlocked");
    if (currentTab === "controls") {
      setCurrentTab("projector");
    }
  };

  // Handlers
  const handleCreateSession = async (params: {
    businessName: string;
    businessDescription: string;
    targetChallenge: string;
    hideSubmissionsUntilReveal: boolean;
    maxVotesPerUser: number;
  }) => {
    const newSession = await createSession(params);
    setSession(newSession);
    const newUrl = `${window.location.pathname}?session=${newSession.code}`;
    window.history.replaceState(null, "", newUrl);
  };

  const handleJoinSession = async (name: string) => {
    if (!session) return;
    const res = await joinSession(session.code, name, participantId);
    setParticipantId(res.participantId);
    setVotesRemaining(res.votesRemaining ?? session.maxVotesPerUser);
  };

  const handleSubmitIdea = async (data: {
    authorName: string;
    isAnonymous: boolean;
    category: IdeaCategory;
    content: string;
  }) => {
    if (!session) return;
    const res = await submitIdea(session.code, {
      authorId: participantId,
      authorName: data.authorName,
      isAnonymous: data.isAnonymous,
      category: data.category,
      content: data.content,
    });
    setSession(res.session);
  };

  const handleVoteIdea = async (ideaId: string) => {
    if (!session) return;
    const res = await toggleVote(session.code, {
      ideaId,
      voterId: participantId,
      action: "toggle",
    });
    setVotesRemaining(res.votesRemaining);
    setSession(res.session);
  };

  const handleToggleReveal = async (isRevealed?: boolean, hideSubmissionsUntilReveal?: boolean) => {
    if (!session) return;
    const res = await toggleReveal(session.code, isRevealed, hideSubmissionsUntilReveal);
    setSession(res.session);
  };

  const handleUpdateStatus = async (status: "ideation" | "voting" | "results" | "closed") => {
    if (!session) return;
    const res = await updateSessionStatus(session.code, { status });
    setSession(res.session);
  };

  const handleSeedDemo = async () => {
    if (!session) return;
    const res = await seedDemoIdeas(session.code);
    setSession(res.session);
  };

  const handleClearIdeas = async () => {
    if (!session) return;
    const res = await clearAllIdeas(session.code);
    setSession(res.session);
  };

  const handleTriggerAiAnalysis = async () => {
    if (!session) return;
    try {
      setIsAnalyzingAi(true);
      const evalResult = await triggerAiAnalysis(session.code);
      setSession((prev) => prev ? { ...prev, aiEvaluation: evalResult } : null);
    } catch (err: any) {
      alert(err.message || "Failed to analyze with AI");
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  if (isLoading && !session) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mb-3" />
        <p className="text-sm font-semibold tracking-wide text-slate-300">
          Loading IdeaSpark Innovation Wall...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-md w-full">
          <h2 className="text-xl font-black text-slate-900 mb-2">Initialize Innovation Session</h2>
          <p className="text-xs text-slate-500 mb-6 font-medium">
            Could not find an active session. Click below to launch a new case study workshop.
          </p>
          <button
            onClick={() => loadSession("BEE42")}
            className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg shadow-indigo-200 transition-all"
          >
            Launch Case Study
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* Top Header */}
      <Header
        session={session}
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onOpenQrModal={() => setIsQrModalOpen(true)}
        onToggleReveal={() => handleToggleReveal(!session?.isRevealed)}
        isInstructorUnlocked={isInstructorUnlocked}
        onLockInstructor={handleLockInstructor}
      />

      {/* Main View Router */}
      <div className="flex-1">
        {session && currentTab === "projector" && (
          <ProjectorWall
            session={session}
            onToggleReveal={() => handleToggleReveal(!session.isRevealed)}
            onOpenQrModal={() => setIsQrModalOpen(true)}
            onNavigateToResults={() => setCurrentTab("results")}
          />
        )}

        {session && currentTab === "student" && (
          <StudentView
            session={session}
            onSubmitIdea={handleSubmitIdea}
            onVoteIdea={handleVoteIdea}
            onJoin={handleJoinSession}
            participantName={participantName}
            isAnonymous={isAnonymous}
            setIsAnonymous={setIsAnonymous}
            setParticipantName={setParticipantName}
            participantId={participantId}
            votesRemaining={votesRemaining}
          />
        )}

        {session && currentTab === "results" && (
          <ResultsView
            session={session}
            onTriggerAiAnalysis={handleTriggerAiAnalysis}
            isAnalyzingAi={isAnalyzingAi}
          />
        )}

        {session && currentTab === "controls" && (
          <LecturerControls
            session={session}
            onCreateSession={handleCreateSession}
            onUpdateStatus={handleUpdateStatus}
            onToggleReveal={handleToggleReveal}
            onSeedDemo={handleSeedDemo}
            onClearIdeas={handleClearIdeas}
            onNavigateToTab={(tab) => handleTabChange(tab)}
            onLockInstructor={handleLockInstructor}
          />
        )}
      </div>

      {/* Projector QR Code Modal */}
      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        session={session}
      />

      {/* Instructor PIN Gate Modal */}
      <InstructorPinModal
        isOpen={isPinModalOpen}
        onSuccess={handleUnlockSuccess}
        onClose={() => setIsPinModalOpen(false)}
      />

    </div>
  );
}
