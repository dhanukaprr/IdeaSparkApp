import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Type definitions for Server
export type IdeaCategory =
  | 'Product / Service'
  | 'Customer Experience'
  | 'Marketing'
  | 'Process'
  | 'Technology'
  | 'Business Model';

export interface ServerIdeaItem {
  id: string;
  sessionId: string;
  authorId: string;
  authorName: string;
  isAnonymous?: boolean;
  category: IdeaCategory;
  content: string;
  createdAt: number;
  votes: number;
  voterIds: string[];
  aiTag?: string;
}

export interface ServerSession {
  id: string;
  code: string;
  title: string;
  businessName: string;
  businessDescription: string;
  targetChallenge: string;
  hostSecret: string;
  createdAt: number;
  status: 'ideation' | 'voting' | 'results' | 'closed';
  hideSubmissionsUntilReveal: boolean;
  isRevealed: boolean;
  maxVotesPerUser: number;
  ideas: ServerIdeaItem[];
  participants: Map<string, { id: string; name: string; lastSeen: number; votesRemaining: number }>;
  aiEvaluation?: {
    mostCreativeIdeaId?: string;
    mostCreativeReason?: string;
    mostPracticalIdeaId?: string;
    mostPracticalReason?: string;
    highestPotentialIdeaId?: string;
    highestPotentialReason?: string;
    executiveSummary?: string;
    categoryInsights?: { category: IdeaCategory; takeaway: string }[];
    discussionPrompts?: string[];
  };
}

// In-Memory store of sessions
const sessions = new Map<string, ServerSession>();

// SSE Event Stream clients
const sseClients = new Map<string, Set<Response>>();

function broadcastSessionUpdate(sessionId: string) {
  const session = sessions.get(sessionId);
  if (!session) return;

  const clients = sseClients.get(sessionId);
  if (!clients || clients.size === 0) return;

  const payload = JSON.stringify(formatSessionForClient(session, true));
  const data = `data: ${payload}\n\n`;

  for (const client of clients) {
    try {
      client.write(data);
    } catch {
      clients.delete(client);
    }
  }
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateId(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).substring(2, 9)}_${Date.now().toString(36)}`;
}

function formatSessionForClient(session: ServerSession, isHost = false) {
  const now = Date.now();
  // Count active participants in last 10 minutes
  let activeCount = 0;
  session.participants.forEach((p) => {
    if (now - p.lastSeen < 1000 * 60 * 10) {
      activeCount++;
    }
  });
  if (activeCount === 0) activeCount = Math.max(1, session.participants.size);

  let formattedIdeas = [...session.ideas];

  // If hideSubmissionsUntilReveal is active and not yet revealed, and requester is not host:
  // Still let the host see the ideas or know count, but hide content from student view if not revealed
  if (session.hideSubmissionsUntilReveal && !session.isRevealed && !isHost) {
    formattedIdeas = formattedIdeas.map((idea) => ({
      ...idea,
      content: "🔒 Hidden until revealed by lecturer",
      authorName: "Participant",
      isRevealed: false,
    }));
  }

  return {
    id: session.id,
    code: session.code,
    title: session.title,
    businessName: session.businessName,
    businessDescription: session.businessDescription,
    targetChallenge: session.targetChallenge,
    createdAt: session.createdAt,
    status: session.status,
    hideSubmissionsUntilReveal: session.hideSubmissionsUntilReveal,
    isRevealed: session.isRevealed,
    maxVotesPerUser: session.maxVotesPerUser,
    ideas: formattedIdeas,
    participantsCount: activeCount,
    aiEvaluation: session.aiEvaluation,
  };
}

// Initial default session: "Bumblebee Hotel"
function initDefaultSession() {
  const defaultCode = "BEE42";
  const defaultSession: ServerSession = {
    id: "session_bumblebee_hotel",
    code: defaultCode,
    title: "Improve This Business: Bumblebee Hotel",
    businessName: "Bumblebee Hotel",
    businessDescription: "A boutique 40-room seaside eco-hotel known for botanical gardens and artisan breakfast, aiming to improve guest satisfaction, direct bookings, and modern sustainability.",
    targetChallenge: "How could we improve this product/service?",
    hostSecret: "host_bumblebee_secret",
    createdAt: Date.now() - 1000 * 60 * 30,
    status: "ideation",
    hideSubmissionsUntilReveal: false,
    isRevealed: true,
    maxVotesPerUser: 3,
    ideas: [
      {
        id: "idea_1",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_1",
        authorName: "Liam T.",
        category: "Customer Experience",
        content: "Allow hotel guests to customize their breakfast hamper through WhatsApp before arriving at the property.",
        createdAt: Date.now() - 1000 * 60 * 18,
        votes: 14,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p12", "p13", "p14"],
      },
      {
        id: "idea_2",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_2",
        authorName: "Sophia K.",
        category: "Marketing",
        content: "Give guests a shareable digital botanical postcard after checkout with a unique 15% friend referral discount.",
        createdAt: Date.now() - 1000 * 60 * 14,
        votes: 11,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11"],
      },
      {
        id: "idea_3",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_3",
        authorName: "Carlos M.",
        category: "Process",
        content: "Use QR-based room service ordering with real-time prep tracking instead of telephone orders to cut wait time.",
        createdAt: Date.now() - 1000 * 60 * 11,
        votes: 9,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9"],
      },
      {
        id: "idea_4",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_4",
        authorName: "Amina R.",
        category: "Technology",
        content: "Smart room energy keys that reward guests with a free cocktail voucher if they conserve AC/heating energy during their stay.",
        createdAt: Date.now() - 1000 * 60 * 8,
        votes: 8,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"],
      },
      {
        id: "idea_5",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_5",
        authorName: "Anonymous",
        isAnonymous: true,
        category: "Business Model",
        content: "Launch a 'Midweek Remote-Work Sanctuary' package with high-speed fiber desk pods and complimentary evening wine tastings.",
        createdAt: Date.now() - 1000 * 60 * 5,
        votes: 7,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7"],
      },
      {
        id: "idea_6",
        sessionId: "session_bumblebee_hotel",
        authorId: "student_6",
        authorName: "Devon L.",
        category: "Product / Service",
        content: "Introduce an on-site honey-harvesting & beekeeping workshop for guests paired with artisan tea tasting.",
        createdAt: Date.now() - 1000 * 60 * 3,
        votes: 12,
        voterIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p12"],
      },
    ],
    participants: new Map([
      ["p1", { id: "p1", name: "Liam T.", lastSeen: Date.now(), votesRemaining: 0 }],
      ["p2", { id: "p2", name: "Sophia K.", lastSeen: Date.now(), votesRemaining: 0 }],
      ["p3", { id: "p3", name: "Carlos M.", lastSeen: Date.now(), votesRemaining: 0 }],
      ["p4", { id: "p4", name: "Amina R.", lastSeen: Date.now(), votesRemaining: 1 }],
      ["p5", { id: "p5", name: "Devon L.", lastSeen: Date.now(), votesRemaining: 0 }],
      ["p6", { id: "p6", name: "Maya S.", lastSeen: Date.now(), votesRemaining: 2 }],
      ["p7", { id: "p7", name: "Lucas W.", lastSeen: Date.now(), votesRemaining: 1 }],
      ["p8", { id: "p8", name: "Elena P.", lastSeen: Date.now(), votesRemaining: 0 }],
    ]),
    aiEvaluation: {
      mostCreativeIdeaId: "idea_6",
      mostCreativeReason: "Capitalizes on the brand's 'Bumblebee' identity with an immersive on-site sensory experience that turns stay into a memorable story.",
      mostPracticalIdeaId: "idea_1",
      mostPracticalReason: "WhatsApp requires zero new app downloads, relies on existing staff communication workflows, and immediately resolves morning dining bottlenecks.",
      highestPotentialIdeaId: "idea_2",
      highestPotentialReason: "Drives organic low-cost guest acquisition while enhancing post-checkout customer delight.",
      executiveSummary: "The class contributed standout solutions spanning guest touchpoint personalization and organic viral referral loops. WhatsApp breakfast and honey workshops offer the strongest synergy.",
      categoryInsights: [
        { category: "Customer Experience", takeaway: "Focus on zero-friction pre-arrival customization." },
        { category: "Marketing", takeaway: "Turn delighted guests into authentic brand ambassadors with shareable incentives." },
        { category: "Product / Service", takeaway: "Leverage the boutique name into interactive physical workshops." },
      ],
      discussionPrompts: [
        "How do we balance highly creative ideas (like beekeeping) with operational feasibility and safety?",
        "Why is a WhatsApp breakfast hamper more realistic for a 40-room boutique hotel than developing a custom mobile app?",
      ],
    },
  };

  sessions.set(defaultSession.id, defaultSession);
  sessions.set(defaultSession.code.toUpperCase(), defaultSession);
}

initDefaultSession();

// Helper to look up session by ID or Code
function findSession(idOrCode: string): ServerSession | undefined {
  if (!idOrCode) return undefined;
  const upper = idOrCode.trim().toUpperCase();
  for (const session of sessions.values()) {
    if (session.id === idOrCode || session.code.toUpperCase() === upper) {
      return session;
    }
  }
  return undefined;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

// List or get all sessions (for switcher/recent)
app.get("/api/sessions", (_req: Request, res: Response) => {
  const list = Array.from(new Set(sessions.values())).map((s) => ({
    id: s.id,
    code: s.code,
    title: s.title,
    businessName: s.businessName,
    ideasCount: s.ideas.length,
    status: s.status,
    createdAt: s.createdAt,
  }));
  res.json(list);
});

// Create a new session
app.post("/api/sessions", (req: Request, res: Response) => {
  const {
    businessName = "Innovative Business",
    businessDescription = "",
    targetChallenge = "How could we improve this product/service?",
    hideSubmissionsUntilReveal = false,
    maxVotesPerUser = 3,
  } = req.body;

  const sessionId = generateId("session");
  const code = generateCode();
  const hostSecret = generateId("secret");

  const newSession: ServerSession = {
    id: sessionId,
    code,
    title: `Improve This Business: ${businessName}`,
    businessName,
    businessDescription,
    targetChallenge,
    hostSecret,
    createdAt: Date.now(),
    status: "ideation",
    hideSubmissionsUntilReveal: !!hideSubmissionsUntilReveal,
    isRevealed: !hideSubmissionsUntilReveal,
    maxVotesPerUser: Number(maxVotesPerUser) || 3,
    ideas: [],
    participants: new Map(),
  };

  sessions.set(sessionId, newSession);
  sessions.set(code, newSession);

  res.status(201).json({
    ...formatSessionForClient(newSession, true),
    hostSecret,
  });
});

// Get session details
app.get("/api/sessions/:idOrCode", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const isHost = req.query.isHost === "true";
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(formatSessionForClient(session, isHost));
});

// Real-time SSE stream for a session
app.get("/api/sessions/:idOrCode/stream", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  if (!sseClients.has(session.id)) {
    sseClients.set(session.id, new Set());
  }
  sseClients.get(session.id)!.add(res);

  // Send initial payload
  const initialData = `data: ${JSON.stringify(formatSessionForClient(session, true))}\n\n`;
  res.write(initialData);

  req.on("close", () => {
    const clients = sseClients.get(session.id);
    if (clients) {
      clients.delete(res);
    }
  });
});

// Join session as participant
app.post("/api/sessions/:idOrCode/join", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const { participantId, name = "Student" } = req.body;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const pid = participantId || generateId("student");
  const participant = session.participants.get(pid) || {
    id: pid,
    name: name.trim() || "Anonymous Student",
    lastSeen: Date.now(),
    votesRemaining: session.maxVotesPerUser,
  };

  participant.lastSeen = Date.now();
  participant.name = name.trim() || participant.name;
  session.participants.set(pid, participant);

  broadcastSessionUpdate(session.id);

  res.json({
    participantId: pid,
    name: participant.name,
    votesRemaining: participant.votesRemaining,
    session: formatSessionForClient(session, false),
  });
});

// Submit an idea
app.post("/api/sessions/:idOrCode/ideas", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const {
    authorId = generateId("user"),
    authorName = "Anonymous",
    isAnonymous = false,
    category,
    content,
  } = req.body;

  const session = findSession(idOrCode);
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  if (!content || !content.trim()) {
    res.status(400).json({ error: "Idea content cannot be empty" });
    return;
  }

  const validCategories: IdeaCategory[] = [
    "Product / Service",
    "Customer Experience",
    "Marketing",
    "Process",
    "Technology",
    "Business Model",
  ];

  const selectedCategory: IdeaCategory = validCategories.includes(category)
    ? category
    : "Product / Service";

  const newIdea: ServerIdeaItem = {
    id: generateId("idea"),
    sessionId: session.id,
    authorId,
    authorName: isAnonymous ? "Anonymous" : authorName.trim() || "Anonymous",
    isAnonymous: !!isAnonymous,
    category: selectedCategory,
    content: content.trim(),
    createdAt: Date.now(),
    votes: 0,
    voterIds: [],
  };

  session.ideas.unshift(newIdea);

  // Update participant activity
  if (session.participants.has(authorId)) {
    const p = session.participants.get(authorId)!;
    p.lastSeen = Date.now();
  }

  broadcastSessionUpdate(session.id);

  res.status(201).json({
    idea: newIdea,
    session: formatSessionForClient(session, false),
  });
});

// Vote or remove vote for an idea
app.post("/api/sessions/:idOrCode/vote", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const { ideaId, voterId, action = "toggle" } = req.body;

  const session = findSession(idOrCode);
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  if (!voterId) {
    res.status(400).json({ error: "Voter ID is required" });
    return;
  }

  const targetIdea = session.ideas.find((i) => i.id === ideaId);
  if (!targetIdea) {
    res.status(404).json({ error: "Idea not found" });
    return;
  }

  // Calculate current votes cast by this user across session
  const totalVotesCastByUser = session.ideas.reduce((acc, curr) => {
    return acc + (curr.voterIds.includes(voterId) ? 1 : 0);
  }, 0);

  const alreadyVoted = targetIdea.voterIds.includes(voterId);

  if (alreadyVoted && (action === "toggle" || action === "remove")) {
    // Remove vote
    targetIdea.voterIds = targetIdea.voterIds.filter((id) => id !== voterId);
    targetIdea.votes = Math.max(0, targetIdea.voterIds.length);
  } else if (!alreadyVoted && (action === "toggle" || action === "add")) {
    if (totalVotesCastByUser >= session.maxVotesPerUser) {
      res.status(400).json({
        error: `You have used all ${session.maxVotesPerUser} votes! Unvote an idea to cast a new one.`,
      });
      return;
    }
    targetIdea.voterIds.push(voterId);
    targetIdea.votes = targetIdea.voterIds.length;
  }

  // Update participant state
  const updatedVotesUsed = session.ideas.reduce((acc, curr) => {
    return acc + (curr.voterIds.includes(voterId) ? 1 : 0);
  }, 0);

  if (session.participants.has(voterId)) {
    const p = session.participants.get(voterId)!;
    p.votesRemaining = Math.max(0, session.maxVotesPerUser - updatedVotesUsed);
    p.lastSeen = Date.now();
  }

  broadcastSessionUpdate(session.id);

  res.json({
    success: true,
    idea: targetIdea,
    votesRemaining: Math.max(0, session.maxVotesPerUser - updatedVotesUsed),
    session: formatSessionForClient(session, false),
  });
});

// Toggle Reveal / Hide submissions
app.post("/api/sessions/:idOrCode/toggle-reveal", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const { isRevealed, hideSubmissionsUntilReveal } = req.body;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  if (typeof isRevealed === "boolean") {
    session.isRevealed = isRevealed;
  } else {
    session.isRevealed = !session.isRevealed;
  }

  if (typeof hideSubmissionsUntilReveal === "boolean") {
    session.hideSubmissionsUntilReveal = hideSubmissionsUntilReveal;
  }

  broadcastSessionUpdate(session.id);

  res.json({
    success: true,
    session: formatSessionForClient(session, true),
  });
});

// Update session state/status (e.g. status='ideation' | 'voting' | 'results' | 'closed')
app.post("/api/sessions/:idOrCode/status", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const { status, maxVotesPerUser, businessName, targetChallenge } = req.body;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  if (status && ["ideation", "voting", "results", "closed"].includes(status)) {
    session.status = status;
    if (status === "voting" || status === "results") {
      session.isRevealed = true; // Auto-reveal on voting or results phase
    }
  }

  if (typeof maxVotesPerUser === "number" && maxVotesPerUser > 0) {
    session.maxVotesPerUser = maxVotesPerUser;
  }

  if (businessName) {
    session.businessName = businessName;
    session.title = `Improve This Business: ${businessName}`;
  }

  if (targetChallenge) {
    session.targetChallenge = targetChallenge;
  }

  broadcastSessionUpdate(session.id);

  res.json({
    success: true,
    session: formatSessionForClient(session, true),
  });
});

// Seed demo ideas for quick classroom testing
app.post("/api/sessions/:idOrCode/seed-demo", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const demoIdeas: { category: IdeaCategory; content: string; author: string; votes: number }[] = [
    {
      category: "Customer Experience",
      content: `Allow ${session.businessName} customers to customize their pre-arrival requests through instant WhatsApp concierge before checking in.`,
      author: "Maya Lin",
      votes: 15,
    },
    {
      category: "Marketing",
      content: `Give customers a branded digital memory card / story template after checkout with an exclusive 15% discount for a tagged friend.`,
      author: "Samir K.",
      votes: 12,
    },
    {
      category: "Process",
      content: `Implement dynamic QR-code service ordering directly from guest tables / rooms to eliminate waiting time and phone hold queues.`,
      author: "Chloe Bennett",
      votes: 9,
    },
    {
      category: "Technology",
      content: `Install automated smart energy monitoring that displays live carbon savings and rewards eco-friendly guest habits with local artisan perks.`,
      author: "Tariq A.",
      votes: 8,
    },
    {
      category: "Business Model",
      content: `Create an off-peak subscription pass or midweek remote-work co-working package with complimentary artisan refreshments.`,
      author: "Anonymous",
      votes: 10,
    },
    {
      category: "Product / Service",
      content: `Partner with regional craftspeople to host weekly interactive workshops on-site that highlight the authentic story behind the brand.`,
      author: "Zack O.",
      votes: 14,
    },
  ];

  demoIdeas.forEach((item, index) => {
    const ideaId = generateId(`demo_${index}`);
    const voterIds = Array.from({ length: item.votes }).map((_, i) => `voter_demo_${index}_${i}`);
    session.ideas.push({
      id: ideaId,
      sessionId: session.id,
      authorId: `author_demo_${index}`,
      authorName: item.author,
      isAnonymous: item.author === "Anonymous",
      category: item.category,
      content: item.content,
      createdAt: Date.now() - (index + 1) * 1000 * 60 * 3,
      votes: item.votes,
      voterIds,
    });
  });

  // Add sample participants
  for (let i = 1; i <= 18; i++) {
    session.participants.set(`demo_student_${i}`, {
      id: `demo_student_${i}`,
      name: `Student ${i}`,
      lastSeen: Date.now(),
      votesRemaining: Math.floor(Math.random() * 3),
    });
  }

  session.isRevealed = true;
  broadcastSessionUpdate(session.id);

  res.json({
    success: true,
    count: demoIdeas.length,
    session: formatSessionForClient(session, true),
  });
});

// Clear all ideas in session
app.post("/api/sessions/:idOrCode/clear-ideas", (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  session.ideas = [];
  session.aiEvaluation = undefined;
  broadcastSessionUpdate(session.id);

  res.json({
    success: true,
    session: formatSessionForClient(session, true),
  });
});

// AI Synthesis & Innovation Analysis with Gemini 3.7 Flash
app.post("/api/sessions/:idOrCode/ai-analyze", async (req: Request, res: Response) => {
  const { idOrCode } = req.params;
  const session = findSession(idOrCode);

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  if (session.ideas.length === 0) {
    res.status(400).json({ error: "No ideas submitted yet to analyze." });
    return;
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback intelligent heuristic evaluation if no API key is set
      const sortedByVotes = [...session.ideas].sort((a, b) => b.votes - a.votes);
      const highestVoted = sortedByVotes[0];
      const mostCreative = session.ideas.find((i) => i.category === "Product / Service" || i.category === "Customer Experience") || session.ideas[0];
      const mostPractical = session.ideas.find((i) => i.category === "Process" || i.category === "Technology") || session.ideas[session.ideas.length - 1];

      const fallbackEvaluation = {
        mostCreativeIdeaId: mostCreative.id,
        mostCreativeReason: `Presents an inventive concept that differentiates ${session.businessName} with distinctive brand personality.`,
        mostPracticalIdeaId: mostPractical.id,
        mostPracticalReason: "Solves an operational pain point quickly with minimal capital expenditure and high execution feasibility.",
        highestPotentialIdeaId: highestVoted.id,
        highestPotentialReason: `Received top peer resonance (${highestVoted.votes} votes) for immediate customer value.`,
        executiveSummary: `The session generated ${session.ideas.length} ideas across diverse business dimensions. Top voted initiatives focus on immediate customer delight and seamless digital process upgrades.`,
        categoryInsights: [
          { category: "Customer Experience" as IdeaCategory, takeaway: "High student interest in personalizing real-time touchpoints." },
          { category: "Marketing" as IdeaCategory, takeaway: "Emphasis on organic peer sharing and post-service engagement loops." },
          { category: "Process" as IdeaCategory, takeaway: "Focus on reducing friction in ordering and customer requests." },
        ],
        discussionPrompts: [
          `Which idea creates the highest ROI with the lowest operational complexity for ${session.businessName}?`,
          "How can the business test the most creative idea on a small pilot budget before full rollout?",
        ],
      };

      session.aiEvaluation = fallbackEvaluation;
      broadcastSessionUpdate(session.id);
      res.json(fallbackEvaluation);
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const ideasSummary = session.ideas.map((idea) => ({
      id: idea.id,
      category: idea.category,
      content: idea.content,
      votes: idea.votes,
      author: idea.authorName,
    }));

    const prompt = `You are a university entrepreneurship and innovation professor leading a classroom debrief on student ideas.
Business Name: "${session.businessName}"
Business Context: "${session.businessDescription || "A business seeking high-impact improvements."}"
Target Challenge: "${session.targetChallenge}"

Here are the ${session.ideas.length} student brainstorm submissions and their peer votes:
${JSON.stringify(ideasSummary, null, 2)}

Evaluate these ideas for a classroom discussion on "Creativity vs Feasibility vs Innovation Impact".
Identify:
1. "Most Creative Idea" (Pick the specific idea ID from the list that is most novel, imaginative, or unconventional, and explain why in 1-2 sharp sentences).
2. "Most Practical Idea" (Pick the specific idea ID that is easiest to execute immediately with high feasibility, and explain why in 1-2 sharp sentences).
3. "Highest Potential / Innovation Sweetspot Idea" (Pick the idea ID that best balances novelty with realistic business viability, and explain why).
4. "Executive Summary" (A 2-sentence synthesis of the class's collective thinking).
5. "Category Insights" (1 concise takeaway for up to 3 active categories).
6. "Discussion Prompts" (2 thought-provoking questions the lecturer can ask the room to spark lively debate).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mostCreativeIdeaId: { type: Type.STRING },
            mostCreativeReason: { type: Type.STRING },
            mostPracticalIdeaId: { type: Type.STRING },
            mostPracticalReason: { type: Type.STRING },
            highestPotentialIdeaId: { type: Type.STRING },
            highestPotentialReason: { type: Type.STRING },
            executiveSummary: { type: Type.STRING },
            categoryInsights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  takeaway: { type: Type.STRING },
                },
                required: ["category", "takeaway"],
              },
            },
            discussionPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "mostCreativeIdeaId",
            "mostCreativeReason",
            "mostPracticalIdeaId",
            "mostPracticalReason",
            "highestPotentialIdeaId",
            "highestPotentialReason",
            "executiveSummary",
            "discussionPrompts",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    // Validate and guarantee valid idea IDs
    const validIds = new Set(session.ideas.map((i) => i.id));
    const fallbackId = session.ideas[0].id;

    const evaluation = {
      mostCreativeIdeaId: validIds.has(parsed.mostCreativeIdeaId) ? parsed.mostCreativeIdeaId : fallbackId,
      mostCreativeReason: parsed.mostCreativeReason || "Inventive and distinctive concept.",
      mostPracticalIdeaId: validIds.has(parsed.mostPracticalIdeaId) ? parsed.mostPracticalIdeaId : fallbackId,
      mostPracticalReason: parsed.mostPracticalReason || "High feasibility and immediate execution.",
      highestPotentialIdeaId: validIds.has(parsed.highestPotentialIdeaId) ? parsed.highestPotentialIdeaId : fallbackId,
      highestPotentialReason: parsed.highestPotentialReason || "Strong balance of novelty and business viability.",
      executiveSummary: parsed.executiveSummary || `The class submitted ${session.ideas.length} innovative perspectives across key operational areas.`,
      categoryInsights: parsed.categoryInsights || [],
      discussionPrompts: parsed.discussionPrompts || [
        "Which idea could generate the earliest quick-win for the founders?",
        "How do we turn the most creative concept into a viable low-risk pilot?",
      ],
    };

    session.aiEvaluation = evaluation;
    broadcastSessionUpdate(session.id);

    res.json(evaluation);
  } catch (error: any) {
    console.error("AI Analysis error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze ideas with AI" });
  }
});

// ----------------------------------------------------
// VITE MIDDLEWARE & SERVER STARTUP
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IdeaSpark server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
