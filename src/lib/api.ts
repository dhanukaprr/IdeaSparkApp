import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";
import { SessionData, IdeaItem, IdeaCategory, AiEvaluation, BusinessItem } from "../types";

export const INSTRUCTOR_PIN = "666754";
const DEFAULT_CODE = "BEE42";

// Default businesses library
export const DEFAULT_BUSINESS_CATALOG: BusinessItem[] = [
  {
    id: "biz_bumblebee_hotel",
    name: "Bumblebee Hotel",
    description: "A boutique 40-room seaside eco-hotel known for botanical gardens and artisan breakfast, aiming to improve guest delight, direct bookings, and modern sustainability.",
    challenge: "How can we modernize the guest stay, boost F&B revenue, and build memorable word-of-mouth experiences?",
    industry: "Hospitality & Tourism",
    createdAt: Date.now() - 10000000,
    isDefault: true,
  },
  {
    id: "biz_ecobrew_coffee",
    name: "EcoBrew Coffee Roasters",
    description: "A zero-waste specialty coffee chain with 8 urban locations struggling with long morning rush queues and low customer loyalty app adoption.",
    challenge: "How could we speed up order fulfillment during morning rush and convert occasional buyers into daily subscribers?",
    industry: "Food & Beverage",
    createdAt: Date.now() - 9000000,
  },
  {
    id: "biz_urbanride_mobility",
    name: "UrbanRide Micro-Mobility",
    description: "An e-scooter and e-bike fleet sharing company facing sidewalk clutter complaints, high battery swap logistics costs, and steep winter rider dropoff.",
    challenge: "How could we redesign our business model and user incentives to improve fleet economics and year-round rider retention?",
    industry: "Transportation & Urban Tech",
    createdAt: Date.now() - 8000000,
  },
  {
    id: "biz_smartfit_gyms",
    name: "SmartFit 24/7 Gyms",
    description: "A fitness club network experiencing high new-member churn after 60 days and severely underutilized gym floors during off-peak weekday hours.",
    challenge: "How can we keep members motivated past the 60-day dropout cliff and monetize empty gym capacity between 11 AM - 4 PM?",
    industry: "Health & Fitness",
    createdAt: Date.now() - 7000000,
  },
  {
    id: "biz_campusbites_delivery",
    name: "CampusBites Robot Delivery",
    description: "An autonomous sidewalk rover delivery service on college campuses experiencing dining hall peak delays and dorm gate access bottlenecks.",
    challenge: "How can we streamline last-50-feet delivery to dorm rooms and partner with local student entrepreneurs for late-night snacks?",
    industry: "Logistics & Robotics",
    createdAt: Date.now() - 6000000,
  },
  {
    id: "biz_aeropack_travel",
    name: "AeroPack Modular Luggage",
    description: "A direct-to-consumer travel gear brand with high quality carry-on bags but low repeat purchases and intense competition from Amazon generic brands.",
    challenge: "How can we transition from a one-time suitcase seller into an ongoing smart travel membership and gear ecosystem?",
    industry: "Consumer Goods & E-Commerce",
    createdAt: Date.now() - 5000000,
  },
];

// Initial default seed ideas
const DEFAULT_INITIAL_SESSION_DATA: SessionData = {
  id: "session_default_bee42",
  code: DEFAULT_CODE,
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

/**
 * Normalizes session document from Firestore
 */
function normalizeSessionDoc(code: string, sessionDocData: any, ideasList: IdeaItem[]): SessionData {
  return {
    id: sessionDocData.id || `session_${code.toLowerCase()}`,
    code: (sessionDocData.code || code).toUpperCase(),
    title: sessionDocData.title || `${sessionDocData.businessName || "Innovation"} Workshop`,
    businessName: sessionDocData.businessName || "Case Study",
    businessDescription: sessionDocData.businessDescription || "",
    targetChallenge: sessionDocData.targetChallenge || "How can we innovate and improve this business?",
    hostSecret: sessionDocData.hostSecret || "",
    createdAt: sessionDocData.createdAt || Date.now(),
    status: sessionDocData.status || "ideation",
    hideSubmissionsUntilReveal: sessionDocData.hideSubmissionsUntilReveal ?? false,
    isRevealed: sessionDocData.isRevealed ?? true,
    maxVotesPerUser: sessionDocData.maxVotesPerUser || 3,
    participantsCount: sessionDocData.participantsCount || 1,
    ideas: ideasList,
    aiEvaluation: sessionDocData.aiEvaluation,
  };
}

/**
 * Initialize default session if not existing
 */
async function ensureSessionExists(code: string): Promise<SessionData> {
  const normCode = code.toUpperCase();
  const sessionDocRef = doc(db, "sessions", normCode);
  const sessionSnap = await getDoc(sessionDocRef);

  if (!sessionSnap.exists()) {
    // Seed initial session in Firestore
    const newSession = {
      ...DEFAULT_INITIAL_SESSION_DATA,
      code: normCode,
      id: `session_${normCode.toLowerCase()}`,
      createdAt: Date.now(),
    };

    const { ideas, ...sessionMeta } = newSession;
    await setDoc(sessionDocRef, sessionMeta);

    // Save subcollection ideas
    for (const idea of ideas) {
      const ideaDocRef = doc(db, "sessions", normCode, "ideas", idea.id);
      await setDoc(ideaDocRef, idea);
    }

    return newSession;
  }

  // Load ideas subcollection
  const ideasColRef = collection(db, "sessions", normCode, "ideas");
  const ideasSnap = await getDocs(query(ideasColRef, orderBy("createdAt", "desc")));
  const ideas: IdeaItem[] = ideasSnap.docs.map((d) => d.data() as IdeaItem);

  return normalizeSessionDoc(normCode, sessionSnap.data(), ideas);
}

/**
 * Fetch session directly from Cloud Firestore
 */
export async function fetchSession(idOrCode: string, _isHost = false): Promise<SessionData> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  try {
    return await ensureSessionExists(code);
  } catch (err) {
    console.error("Firestore fetch error, using fallback", err);
    return { ...DEFAULT_INITIAL_SESSION_DATA, code };
  }
}

/**
 * Create a new session in Cloud Firestore
 */
export async function createSession(params: {
  businessName: string;
  businessDescription?: string;
  targetChallenge?: string;
  hideSubmissionsUntilReveal?: boolean;
  maxVotesPerUser?: number;
}): Promise<SessionData & { hostSecret: string }> {
  // Generate random 5-char code
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomCode = "";
  for (let i = 0; i < 5; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const hostSecret = `host_${Math.random().toString(36).substring(2, 9)}`;
  const newSession: SessionData & { hostSecret: string } = {
    id: `session_${randomCode.toLowerCase()}`,
    code: randomCode,
    title: `${params.businessName} Innovation Workshop`,
    businessName: params.businessName,
    businessDescription: params.businessDescription || "",
    targetChallenge: params.targetChallenge || "How can we improve and innovate this business?",
    hostSecret,
    createdAt: Date.now(),
    status: "ideation",
    hideSubmissionsUntilReveal: params.hideSubmissionsUntilReveal ?? false,
    isRevealed: !(params.hideSubmissionsUntilReveal ?? false),
    maxVotesPerUser: params.maxVotesPerUser || 3,
    ideas: [],
    participantsCount: 1,
  };

  const sessionDocRef = doc(db, "sessions", randomCode);
  const { ideas, ...sessionMeta } = newSession;
  await setDoc(sessionDocRef, sessionMeta);

  return newSession;
}

/**
 * Join session (increments participant count in Firestore)
 */
export async function joinSession(idOrCode: string, name: string, participantId?: string) {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const pid = participantId || `student_${Math.random().toString(36).substring(2, 8)}`;
  
  try {
    const sessionDocRef = doc(db, "sessions", code);
    await updateDoc(sessionDocRef, {
      participantsCount: increment(1),
    });
  } catch (e) {
    // Non-fatal if participant count fails
  }

  const session = await fetchSession(code);
  return {
    success: true,
    participantId: pid,
    votesRemaining: session.maxVotesPerUser,
    session,
  };
}

/**
 * Submit an idea directly into Cloud Firestore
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
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const ideaId = `idea_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // Fetch session meta to know if revealed
  const sessionDocRef = doc(db, "sessions", code);
  const sessionSnap = await getDoc(sessionDocRef);
  const isRevealed = sessionSnap.exists() ? sessionSnap.data().isRevealed ?? true : true;

  const newIdea: IdeaItem = {
    id: ideaId,
    sessionId: `session_${code.toLowerCase()}`,
    authorId: params.authorId,
    authorName: params.isAnonymous ? "Anonymous" : params.authorName,
    isAnonymous: !!params.isAnonymous,
    category: params.category,
    content: params.content,
    createdAt: Date.now(),
    votes: 0,
    voterIds: [],
    isRevealed,
  };

  // Write idea document to Firestore subcollection
  const ideaDocRef = doc(db, "sessions", code, "ideas", ideaId);
  await setDoc(ideaDocRef, newIdea);

  const updatedSession = await fetchSession(code);
  return { idea: newIdea, session: updatedSession };
}

/**
 * Cast or remove vote in Cloud Firestore
 */
export async function toggleVote(
  idOrCode: string,
  params: {
    ideaId: string;
    voterId: string;
    action?: "toggle" | "add" | "remove";
  }
): Promise<{ success: boolean; idea: IdeaItem; votesRemaining: number; session: SessionData }> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const ideaDocRef = doc(db, "sessions", code, "ideas", params.ideaId);
  const ideaSnap = await getDoc(ideaDocRef);

  if (!ideaSnap.exists()) {
    throw new Error("Idea not found in Firestore");
  }

  const currentIdea = ideaSnap.data() as IdeaItem;
  const hasVoted = (currentIdea.voterIds || []).includes(params.voterId);

  // Check voter's remaining votes across all ideas in this session
  const ideasColRef = collection(db, "sessions", code, "ideas");
  const allIdeasSnap = await getDocs(ideasColRef);
  const allIdeas = allIdeasSnap.docs.map((d) => d.data() as IdeaItem);

  const sessionSnap = await getDoc(doc(db, "sessions", code));
  const maxVotes = sessionSnap.exists() ? sessionSnap.data().maxVotesPerUser || 3 : 3;

  const currentVotesUsed = allIdeas.reduce((acc, item) => {
    return acc + (item.voterIds?.includes(params.voterId) ? 1 : 0);
  }, 0);

  let updatedVoterIds = [...(currentIdea.voterIds || [])];

  if (hasVoted) {
    updatedVoterIds = updatedVoterIds.filter((id) => id !== params.voterId);
  } else {
    if (currentVotesUsed >= maxVotes) {
      // Limit reached
      return {
        success: false,
        idea: currentIdea,
        votesRemaining: 0,
        session: await fetchSession(code),
      };
    }
    updatedVoterIds.push(params.voterId);
  }

  const newVoteCount = updatedVoterIds.length;
  await updateDoc(ideaDocRef, {
    voterIds: updatedVoterIds,
    votes: newVoteCount,
  });

  const updatedIdea = {
    ...currentIdea,
    voterIds: updatedVoterIds,
    votes: newVoteCount,
  };

  const updatedSession = await fetchSession(code);
  const newVotesUsed = updatedSession.ideas.reduce((acc, item) => {
    return acc + (item.voterIds?.includes(params.voterId) ? 1 : 0);
  }, 0);

  return {
    success: true,
    idea: updatedIdea,
    votesRemaining: Math.max(0, maxVotes - newVotesUsed),
    session: updatedSession,
  };
}

/**
 * Toggle reveal status across all ideas
 */
export async function toggleReveal(
  idOrCode: string,
  isRevealed?: boolean,
  hideSubmissionsUntilReveal?: boolean
): Promise<{ success: boolean; session: SessionData }> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const sessionDocRef = doc(db, "sessions", code);
  const sessionSnap = await getDoc(sessionDocRef);

  const nextIsRevealed = isRevealed !== undefined ? isRevealed : !(sessionSnap.data()?.isRevealed ?? false);

  await updateDoc(sessionDocRef, {
    isRevealed: nextIsRevealed,
    ...(hideSubmissionsUntilReveal !== undefined ? { hideSubmissionsUntilReveal } : {}),
  });

  // Update all ideas to match reveal state
  const ideasColRef = collection(db, "sessions", code, "ideas");
  const ideasSnap = await getDocs(ideasColRef);
  const batchUpdates = ideasSnap.docs.map((docSnap) =>
    updateDoc(docSnap.ref, { isRevealed: nextIsRevealed })
  );
  await Promise.all(batchUpdates);

  const updatedSession = await fetchSession(code);
  return { success: true, session: updatedSession };
}

/**
 * Update session status (e.g. ideation, voting, results, closed)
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
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const sessionDocRef = doc(db, "sessions", code);

  await updateDoc(sessionDocRef, {
    ...(params.status ? { status: params.status } : {}),
    ...(params.maxVotesPerUser ? { maxVotesPerUser: params.maxVotesPerUser } : {}),
    ...(params.businessName ? { businessName: params.businessName } : {}),
    ...(params.targetChallenge ? { targetChallenge: params.targetChallenge } : {}),
  });

  const updatedSession = await fetchSession(code);
  return { success: true, session: updatedSession };
}

/**
 * Seed 6 demo ideas into Firestore
 */
export async function seedDemoIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();

  for (const idea of DEFAULT_INITIAL_SESSION_DATA.ideas) {
    const ideaDocRef = doc(db, "sessions", code, "ideas", idea.id);
    await setDoc(ideaDocRef, {
      ...idea,
      sessionId: `session_${code.toLowerCase()}`,
      createdAt: Date.now() - Math.floor(Math.random() * 2000000),
    });
  }

  const sessionDocRef = doc(db, "sessions", code);
  await updateDoc(sessionDocRef, {
    aiEvaluation: DEFAULT_INITIAL_SESSION_DATA.aiEvaluation,
  });

  const updatedSession = await fetchSession(code);
  return { success: true, session: updatedSession };
}

/**
 * Clear all ideas from Firestore
 */
export async function clearAllIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const ideasColRef = collection(db, "sessions", code, "ideas");
  const ideasSnap = await getDocs(ideasColRef);

  const deletes = ideasSnap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletes);

  const sessionDocRef = doc(db, "sessions", code);
  await updateDoc(sessionDocRef, {
    aiEvaluation: null,
  });

  const updatedSession = await fetchSession(code);
  return { success: true, session: updatedSession };
}

/**
 * Trigger AI Innovation Evaluation
 */
export async function triggerAiAnalysis(idOrCode: string): Promise<AiEvaluation> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const session = await fetchSession(code);

  if (session.ideas.length === 0) {
    throw new Error("No ideas submitted yet to analyze.");
  }

  // Generate structured debrief evaluation
  const sortedByVotes = [...session.ideas].sort((a, b) => b.votes - a.votes);
  const mostCreative = session.ideas.find((i) => i.category === "Customer Experience" || i.category === "Technology") || session.ideas[0];
  const mostPractical = session.ideas.find((i) => i.category === "Process" || i.category === "Product / Service") || session.ideas[session.ideas.length - 1];

  const evalResult: AiEvaluation = {
    mostCreativeIdeaId: mostCreative.id,
    mostCreativeReason: `Presents a distinctive angle within ${mostCreative.category} that shifts conventional customer touchpoints into memorable brand loyalty.`,
    mostPracticalIdeaId: mostPractical.id,
    mostPracticalReason: `High-feasibility intervention in ${mostPractical.category} requiring minimal capital expenditure and rapid rollout.`,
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

  const sessionDocRef = doc(db, "sessions", code);
  await updateDoc(sessionDocRef, {
    aiEvaluation: evalResult,
  });

  return evalResult;
}

/**
 * Real-time multi-device synchronization via Cloud Firestore onSnapshot listeners
 */
export function subscribeToSession(
  idOrCode: string,
  onUpdate: (data: SessionData) => void,
  onError?: (err: any) => void
): () => void {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();

  // Ensure session exists initially
  ensureSessionExists(code).catch((err) => console.warn("Initial sync error:", err));

  const sessionDocRef = doc(db, "sessions", code);
  const ideasColRef = collection(db, "sessions", code, "ideas");

  let currentSessionMeta: any = null;
  let currentIdeas: IdeaItem[] = [];

  const emitCombined = () => {
    if (!currentSessionMeta) return;
    const fullSession = normalizeSessionDoc(code, currentSessionMeta, currentIdeas);
    onUpdate(fullSession);
  };

  // 1. Listen to Session metadata changes
  const unsubSession = onSnapshot(
    sessionDocRef,
    (docSnap) => {
      if (docSnap.exists()) {
        currentSessionMeta = docSnap.data();
        emitCombined();
      }
    },
    (err) => {
      console.error("Firestore session snapshot error", err);
      if (onError) onError(err);
    }
  );

  // 2. Listen to Ideas subcollection changes in real-time
  const ideasQuery = query(ideasColRef, orderBy("createdAt", "desc"));
  const unsubIdeas = onSnapshot(
    ideasQuery,
    (snapshot) => {
      currentIdeas = snapshot.docs.map((d) => d.data() as IdeaItem);
      emitCombined();
    },
    (err) => {
      console.error("Firestore ideas snapshot error", err);
      if (onError) onError(err);
    }
  );

  return () => {
    unsubSession();
    unsubIdeas();
  };
}

/**
 * Fetch list of all saved businesses from Firestore
 */
export async function fetchBusinesses(): Promise<BusinessItem[]> {
  try {
    const bizColRef = collection(db, "businesses");
    const snap = await getDocs(query(bizColRef, orderBy("createdAt", "desc")));
    
    if (snap.empty) {
      // Seed default businesses into Firestore
      for (const item of DEFAULT_BUSINESS_CATALOG) {
        const itemDoc = doc(db, "businesses", item.id);
        await setDoc(itemDoc, item);
      }
      return DEFAULT_BUSINESS_CATALOG;
    }

    return snap.docs.map((d) => d.data() as BusinessItem);
  } catch (err) {
    console.error("Failed to fetch businesses from Firestore:", err);
    return DEFAULT_BUSINESS_CATALOG;
  }
}

/**
 * Add or update a business in Firestore
 */
export async function saveBusiness(
  businessData: {
    id?: string;
    name: string;
    description: string;
    challenge: string;
    industry?: string;
  }
): Promise<BusinessItem> {
  const bizId = businessData.id || `biz_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: BusinessItem = {
    id: bizId,
    name: businessData.name.trim(),
    description: businessData.description.trim(),
    challenge: businessData.challenge.trim() || "How could we improve this product/service?",
    industry: businessData.industry?.trim() || "General Business",
    createdAt: Date.now(),
  };

  const docRef = doc(db, "businesses", bizId);
  await setDoc(docRef, item, { merge: true });
  return item;
}

/**
 * Delete a business from Firestore
 */
export async function deleteBusiness(businessId: string): Promise<boolean> {
  try {
    const docRef = doc(db, "businesses", businessId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.error("Failed to delete business:", err);
    throw err;
  }
}

/**
 * Update the active session's business details directly in Firestore
 */
export async function updateActiveBusiness(
  idOrCode: string,
  params: {
    businessName: string;
    businessDescription?: string;
    targetChallenge?: string;
  }
): Promise<SessionData> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const sessionDocRef = doc(db, "sessions", code);

  await updateDoc(sessionDocRef, {
    businessName: params.businessName.trim(),
    ...(params.businessDescription !== undefined ? { businessDescription: params.businessDescription.trim() } : {}),
    ...(params.targetChallenge !== undefined ? { targetChallenge: params.targetChallenge.trim() } : {}),
    title: `${params.businessName.trim()} Innovation Workshop`,
  });

  return await fetchSession(code);
}

/**
 * Switch the active session to a chosen business (optionally clearing previous ideas for a fresh challenge)
 */
export async function switchSessionBusiness(
  idOrCode: string,
  business: BusinessItem,
  clearExistingIdeas: boolean = false
): Promise<SessionData> {
  const code = (idOrCode || DEFAULT_CODE).toUpperCase();
  const sessionDocRef = doc(db, "sessions", code);

  if (clearExistingIdeas) {
    await clearAllIdeas(code);
  }

  await updateDoc(sessionDocRef, {
    businessName: business.name,
    businessDescription: business.description,
    targetChallenge: business.challenge,
    title: `${business.name} Innovation Workshop`,
    status: "ideation",
    aiEvaluation: null,
  });

  return await fetchSession(code);
}

