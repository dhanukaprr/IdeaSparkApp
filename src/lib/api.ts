import { SessionData, IdeaItem, IdeaCategory, AiEvaluation } from "../types";

const API_BASE = "/api";

// BroadcastChannel for cross-tab multi-user synchronization when deployed statically (e.g. Netlify)
const broadcastChannel = typeof window !== "undefined" && "BroadcastChannel" in window
  ? new BroadcastChannel("ideaspark_session_channel")
  : null;

// Initial default session data for instant offline / static hosting readiness
const DEFAULT_INITIAL_SESSION: SessionData = {
  id: "session_default_bee42",
  code: "BEE42",
  title: "Bumblebee Hotel Guest Experience Overhaul",
  businessName: "Bumblebee Hotel",
  businessDescription: "A charming boutique 40-room coastal hotel aiming to increase guest delight, direct bookings, and modern digital amenities.",
  targetChallenge: "How can we modernize guest stay, boost F&B revenue, and build memorable word-of-mouth experiences?",
  hostSecret: "host_default_secret",
  createdAt: Date.now() - 3600000,
  status: "ideation",
  hideSubmissionsUntilReveal: false,
  isRevealed: true,
  maxVotesPerUser: 3,
  participantsCount: 18,
  ideas: [
    {
      id: "idea_seed_1",
      sessionId: "session_default_bee42",
      authorId: "p_alex",
      authorName: "Alex M.",
      isAnonymous: false,
      category: "Customer Experience",
      content: "Welcome tea ritual featuring local coastal botanical infusions paired with a handwritten welcome note.",
      createdAt: Date.now() - 1800000,
      votes: 14,
      voterIds: ["p_alex", "p_maya", "p_liam", "p_sophia", "p_noah"],
      isRevealed: true,
    },
    {
      id: "idea_seed_2",
      sessionId: "session_default_bee42",
      authorId: "p_maya",
      authorName: "Maya T.",
      isAnonymous: false,
      category: "Technology",
      content: "NFC digital room key in Apple Wallet with instant 1-tap room service & pool towel requests.",
      createdAt: Date.now() - 1500000,
      votes: 11,
      voterIds: ["p_maya", "p_liam", "p_noah"],
      isRevealed: true,
    },
    {
      id: "idea_seed_3",
      sessionId: "session_default_bee42",
      authorId: "p_liam",
      authorName: "Liam K.",
      isAnonymous: false,
      category: "Marketing",
      content: "Sunset rooftop photography pop-up with a branded golden-hour photo frame for guest Instagram stories.",
      createdAt: Date.now() - 1200000,
      votes: 9,
      voterIds: ["p_liam", "p_sophia"],
      isRevealed: true,
    },
    {
      id: "idea_seed_4",
      sessionId: "session_default_bee42",
      authorId: "p_sophia",
      authorName: "Sophia R.",
      isAnonymous: false,
      category: "Business Model",
      content: "Work-From-Coast midweek staycation package including high-speed fiber desk & artisanal breakfast credit.",
      createdAt: Date.now() - 900000,
      votes: 8,
      voterIds: ["p_sophia"],
      isRevealed: true,
    },
    {
      id: "idea_seed_5",
      sessionId: "session_default_bee42",
      authorId: "p_noah",
      authorName: "Noah W.",
      isAnonymous: false,
      category: "Process",
      content: "Zero-wait express WhatsApp checkout with automated luggage pickup & digital invoice dispatch.",
      createdAt: Date.now() - 600000,
      votes: 7,
      voterIds: ["p_noah"],
      isRevealed: true,
    },
    {
      id: "idea_seed_6",
      sessionId: "session_default_bee42",
      authorId: "p_emma",
      authorName: "Emma D.",
      isAnonymous: true,
      category: "Product / Service",
      content: "Curated sleep concierge menu with customizable pillow density, white noise machines, and lavender mists.",
      createdAt: Date.now() - 300000,
      votes: 6,
      voterIds: ["p_emma"],
      isRevealed: true,
    },
  ],
  aiEvaluation: {
    mostCreativeIdeaId: "idea_seed_1",
    mostCreativeReason: "Transforms ordinary hotel check-in into a signature sensory brand moment that is hard for standardized hotel chains to replicate.",
    mostPracticalIdeaId: "idea_seed_5",
    mostPracticalReason: "Solves morning desk bottlenecks with standard WhatsApp messaging tools already familiar to guests without expensive custom software.",
    highestPotentialIdeaId: "idea_seed_4",
    highestPotentialReason: "Taps into empty midweek room capacity by targeting remote professionals with guaranteed yield.",
    executiveSummary: "The class generated a balanced innovation portfolio spanning low-cost operational hospitality touchpoints and high-margin midweek work-stay revenue models.",
    discussionPrompts: [
      "How can Bumblebee Hotel validate the Sleep Concierge concept without buying inventory upfront?",
      "Which idea would drive the highest immediate increase in direct hotel bookings vs OTA platforms (Expedia/Booking.com)?",
      "What operational challenges might staff encounter with the Express WhatsApp checkout workflow?",
      "How could the Sunset Photography pop-up be monetized with local beverage or craft partnerships?",
    ],
  },
};

// Local storage helper
function getLocalSession(code: string): SessionData {
  try {
    const key = `ideaspark_session_${code.toUpperCase()}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn("Error reading local session", e);
  }
  
  // Return default session updated with requested code
  const initial = { ...DEFAULT_INITIAL_SESSION, code: code.toUpperCase() };
  saveLocalSession(initial);
  return initial;
}

function saveLocalSession(session: SessionData): void {
  try {
    const key = `ideaspark_session_${session.code.toUpperCase()}`;
    localStorage.setItem(key, JSON.stringify(session));
    
    // Broadcast to other open browser tabs
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: "SESSION_UPDATED", session });
    }
    window.dispatchEvent(new CustomEvent("ideaspark_local_update", { detail: session }));
  } catch (e) {
    console.warn("Error saving local session", e);
  }
}

/**
 * Fetch session from backend server, falling back seamlessly to local storage
 */
export async function fetchSession(idOrCode: string, isHost = false): Promise<SessionData> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}?isHost=${isHost}`);
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data);
      return data;
    }
  } catch (err) {
    // Server is unreachable (e.g. running statically on Netlify)
  }
  
  return getLocalSession(idOrCode);
}

/**
 * Create a new session
 */
export async function createSession(params: {
  businessName: string;
  businessDescription?: string;
  targetChallenge?: string;
  hideSubmissionsUntilReveal?: boolean;
  maxVotesPerUser?: number;
}): Promise<SessionData & { hostSecret: string }> {
  try {
    const res = await fetch(`${API_BASE}/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data);
      return data;
    }
  } catch (err) {
    // Fallback to local creation
  }

  // Generate random 5-char PIN
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomCode = "";
  for (let i = 0; i < 5; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const newSession: SessionData & { hostSecret: string } = {
    id: `session_${Date.now()}`,
    code: randomCode,
    title: `${params.businessName} Innovation Workshop`,
    businessName: params.businessName,
    businessDescription: params.businessDescription || "",
    targetChallenge: params.targetChallenge || "How can we improve and innovate this business?",
    hostSecret: `host_${Math.random().toString(36).substring(2, 9)}`,
    createdAt: Date.now(),
    status: "ideation",
    hideSubmissionsUntilReveal: params.hideSubmissionsUntilReveal ?? true,
    isRevealed: !(params.hideSubmissionsUntilReveal ?? true),
    maxVotesPerUser: params.maxVotesPerUser || 3,
    ideas: [],
    participantsCount: 1,
  };

  saveLocalSession(newSession);
  return newSession;
}

/**
 * Join session
 */
export async function joinSession(idOrCode: string, name: string, participantId?: string) {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, participantId }),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      return res.json();
    }
  } catch (err) {
    // Fallback
  }

  const pid = participantId || `student_${Math.random().toString(36).substring(2, 8)}`;
  const session = getLocalSession(idOrCode);
  return {
    success: true,
    participantId: pid,
    votesRemaining: session.maxVotesPerUser,
    session,
  };
}

/**
 * Submit an idea
 */
export async function submitIdea(
  idOrCode: string,
  params: {
    authorId: string;
    authorName: string;
    isAnonymous?: boolean;
    category: IdeaCategory;
    content: string;
  }
): Promise<{ idea: IdeaItem; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/ideas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  const newIdea: IdeaItem = {
    id: `idea_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    sessionId: session.id,
    authorId: params.authorId,
    authorName: params.isAnonymous ? "Anonymous" : params.authorName,
    isAnonymous: !!params.isAnonymous,
    category: params.category,
    content: params.content,
    createdAt: Date.now(),
    votes: 0,
    voterIds: [],
    isRevealed: session.isRevealed,
  };

  const updatedIdeas = [newIdea, ...session.ideas];
  const updatedSession: SessionData = {
    ...session,
    ideas: updatedIdeas,
    participantsCount: Math.max(session.participantsCount, 1),
  };

  saveLocalSession(updatedSession);
  return { idea: newIdea, session: updatedSession };
}

/**
 * Vote or remove vote
 */
export async function toggleVote(
  idOrCode: string,
  params: {
    ideaId: string;
    voterId: string;
    action?: "toggle" | "add" | "remove";
  }
): Promise<{ success: boolean; idea: IdeaItem; votesRemaining: number; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  let updatedIdea: IdeaItem | undefined;
  
  // Count user's current votes
  const currentVotesUsed = session.ideas.reduce((acc, item) => {
    return acc + (item.voterIds.includes(params.voterId) ? 1 : 0);
  }, 0);

  const updatedIdeas = session.ideas.map((idea) => {
    if (idea.id !== params.ideaId) return idea;
    
    const hasVoted = idea.voterIds.includes(params.voterId);
    let newVoterIds = [...idea.voterIds];

    if (hasVoted) {
      newVoterIds = newVoterIds.filter((id) => id !== params.voterId);
    } else {
      if (currentVotesUsed >= session.maxVotesPerUser) {
        return idea;
      }
      newVoterIds.push(params.voterId);
    }

    updatedIdea = {
      ...idea,
      voterIds: newVoterIds,
      votes: newVoterIds.length,
    };
    return updatedIdea;
  });

  const updatedSession: SessionData = {
    ...session,
    ideas: updatedIdeas,
  };

  saveLocalSession(updatedSession);

  const finalVotesUsed = updatedIdeas.reduce((acc, item) => {
    return acc + (item.voterIds.includes(params.voterId) ? 1 : 0);
  }, 0);

  return {
    success: true,
    idea: updatedIdea || session.ideas.find((i) => i.id === params.ideaId)!,
    votesRemaining: Math.max(0, session.maxVotesPerUser - finalVotesUsed),
    session: updatedSession,
  };
}

/**
 * Toggle reveal
 */
export async function toggleReveal(
  idOrCode: string,
  isRevealed?: boolean,
  hideSubmissionsUntilReveal?: boolean
): Promise<{ success: boolean; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/toggle-reveal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRevealed, hideSubmissionsUntilReveal }),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  const nextIsRevealed = isRevealed !== undefined ? isRevealed : !session.isRevealed;
  const updatedSession: SessionData = {
    ...session,
    isRevealed: nextIsRevealed,
    hideSubmissionsUntilReveal: hideSubmissionsUntilReveal !== undefined ? hideSubmissionsUntilReveal : session.hideSubmissionsUntilReveal,
    ideas: session.ideas.map((i) => ({ ...i, isRevealed: nextIsRevealed })),
  };

  saveLocalSession(updatedSession);
  return { success: true, session: updatedSession };
}

/**
 * Update session status
 */
export async function updateSessionStatus(
  idOrCode: string,
  params: {
    status?: "ideation" | "voting" | "results" | "closed";
    maxVotesPerUser?: number;
    businessName?: string;
    targetChallenge?: string;
  }
): Promise<{ success: boolean; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  const updatedSession: SessionData = {
    ...session,
    ...(params.status ? { status: params.status } : {}),
    ...(params.maxVotesPerUser ? { maxVotesPerUser: params.maxVotesPerUser } : {}),
    ...(params.businessName ? { businessName: params.businessName } : {}),
    ...(params.targetChallenge ? { targetChallenge: params.targetChallenge } : {}),
  };

  saveLocalSession(updatedSession);
  return { success: true, session: updatedSession };
}

/**
 * Seed demo ideas
 */
export async function seedDemoIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/seed-demo`, {
      method: "POST",
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  const updatedSession: SessionData = {
    ...session,
    ideas: DEFAULT_INITIAL_SESSION.ideas.map((idea) => ({
      ...idea,
      sessionId: session.id,
      createdAt: Date.now() - Math.floor(Math.random() * 1000000),
    })),
    aiEvaluation: DEFAULT_INITIAL_SESSION.aiEvaluation,
  };

  saveLocalSession(updatedSession);
  return { success: true, session: updatedSession };
}

/**
 * Clear all ideas
 */
export async function clearAllIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/clear-ideas`, {
      method: "POST",
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      const data = await res.json();
      saveLocalSession(data.session);
      return data;
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  const updatedSession: SessionData = {
    ...session,
    ideas: [],
    aiEvaluation: undefined,
  };

  saveLocalSession(updatedSession);
  return { success: true, session: updatedSession };
}

/**
 * Trigger AI analysis
 */
export async function triggerAiAnalysis(idOrCode: string): Promise<AiEvaluation> {
  try {
    const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/ai-analyze`, {
      method: "POST",
    });
    const contentType = res.headers.get("content-type");
    if (res.ok && contentType && contentType.includes("application/json")) {
      return res.json();
    }
  } catch (err) {
    // Fallback
  }

  const session = getLocalSession(idOrCode);
  if (session.ideas.length === 0) {
    throw new Error("No ideas submitted yet to analyze.");
  }

  // Fallback intelligent heuristic debrief if Gemini API is unreachable
  const sortedByVotes = [...session.ideas].sort((a, b) => b.votes - a.votes);
  const mostCreative = session.ideas.find((i) => i.category === "Customer Experience" || i.category === "Technology") || session.ideas[0];
  const mostPractical = session.ideas.find((i) => i.category === "Process" || i.category === "Product / Service") || session.ideas[session.ideas.length - 1];

  const evalResult: AiEvaluation = {
    mostCreativeIdeaId: mostCreative.id,
    mostCreativeReason: `Presents an innovative angle within ${mostCreative.category} that shifts conventional customer touchpoints.`,
    mostPracticalIdeaId: mostPractical.id,
    mostPracticalReason: `High-feasibility intervention in ${mostPractical.category} requiring low capital expenditure and quick deployment.`,
    highestPotentialIdeaId: sortedByVotes[0]?.id,
    highestPotentialReason: "High peer resonance and clear commercial applicability.",
    executiveSummary: `Analysis of ${session.ideas.length} student submissions for ${session.businessName}: The cohort generated strong practical ideas with a focus on immediate operational efficiency and enhanced customer delight.`,
    discussionPrompts: [
      `How does "${mostCreative.content}" change the unit economics or brand perception?`,
      `What is the biggest operational roadblock in executing "${mostPractical.content}" next week?`,
      `How can the top-voted idea be tested with a small $500 pilot experiment?`,
      `Which of these proposals provides the most durable competitive moat against rivals?`,
    ],
  };

  const updatedSession: SessionData = {
    ...session,
    aiEvaluation: evalResult,
  };
  saveLocalSession(updatedSession);

  return evalResult;
}

/**
 * Real-time SSE / Broadcast subscription
 */
export function subscribeToSession(
  idOrCode: string,
  onUpdate: (data: SessionData) => void,
  onError?: (err: any) => void
): () => void {
  let eventSource: EventSource | null = null;

  try {
    eventSource = new EventSource(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/stream`);
    
    eventSource.onmessage = (event) => {
      try {
        const data: SessionData = JSON.parse(event.data);
        saveLocalSession(data);
        onUpdate(data);
      } catch (e) {
        console.error("Failed to parse SSE payload", e);
      }
    };

    eventSource.onerror = (err) => {
      // If server is not present (Netlify), close SSE gracefully
      if (eventSource) {
        eventSource.close();
        eventSource = null;
      }
      if (onError) onError(err);
    };
  } catch (e) {
    // SSE not supported or offline
  }

  // Cross-tab broadcast listener (works on static hosting & Netlify)
  const handleBroadcast = (event: MessageEvent) => {
    if (event.data && event.data.type === "SESSION_UPDATED") {
      const sess = event.data.session as SessionData;
      if (sess && sess.code.toUpperCase() === idOrCode.toUpperCase()) {
        onUpdate(sess);
      }
    }
  };

  const handleLocalCustomEvent = (event: Event) => {
    const custom = event as CustomEvent<SessionData>;
    if (custom.detail && custom.detail.code.toUpperCase() === idOrCode.toUpperCase()) {
      onUpdate(custom.detail);
    }
  };

  if (broadcastChannel) {
    broadcastChannel.addEventListener("message", handleBroadcast);
  }
  window.addEventListener("ideaspark_local_update", handleLocalCustomEvent);

  return () => {
    if (eventSource) {
      eventSource.close();
    }
    if (broadcastChannel) {
      broadcastChannel.removeEventListener("message", handleBroadcast);
    }
    window.removeEventListener("ideaspark_local_update", handleLocalCustomEvent);
  };
}
