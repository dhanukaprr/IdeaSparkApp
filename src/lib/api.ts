import { SessionData, IdeaItem, IdeaCategory, AiEvaluation } from "../types";

const API_BASE = "/api";

export async function fetchSession(idOrCode: string, isHost = false): Promise<SessionData> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}?isHost=${isHost}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch session");
  }
  return res.json();
}

export async function createSession(params: {
  businessName: string;
  businessDescription?: string;
  targetChallenge?: string;
  hideSubmissionsUntilReveal?: boolean;
  maxVotesPerUser?: number;
}): Promise<SessionData & { hostSecret: string }> {
  const res = await fetch(`${API_BASE}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to create session");
  }
  return res.json();
}

export async function joinSession(idOrCode: string, name: string, participantId?: string) {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, participantId }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to join session");
  }
  return res.json();
}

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
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/ideas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to submit idea");
  }
  return res.json();
}

export async function toggleVote(
  idOrCode: string,
  params: {
    ideaId: string;
    voterId: string;
    action?: "toggle" | "add" | "remove";
  }
): Promise<{ success: boolean; idea: IdeaItem; votesRemaining: number; session: SessionData }> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to register vote");
  }
  return res.json();
}

export async function toggleReveal(
  idOrCode: string,
  isRevealed?: boolean,
  hideSubmissionsUntilReveal?: boolean
): Promise<{ success: boolean; session: SessionData }> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/toggle-reveal`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isRevealed, hideSubmissionsUntilReveal }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to toggle reveal");
  }
  return res.json();
}

export async function updateSessionStatus(
  idOrCode: string,
  params: {
    status?: "ideation" | "voting" | "results" | "closed";
    maxVotesPerUser?: number;
    businessName?: string;
    targetChallenge?: string;
  }
): Promise<{ success: boolean; session: SessionData }> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update session");
  }
  return res.json();
}

export async function seedDemoIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/seed-demo`, {
    method: "POST",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to seed demo ideas");
  }
  return res.json();
}

export async function clearAllIdeas(idOrCode: string): Promise<{ success: boolean; session: SessionData }> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/clear-ideas`, {
    method: "POST",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to clear ideas");
  }
  return res.json();
}

export async function triggerAiAnalysis(idOrCode: string): Promise<AiEvaluation> {
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/ai-analyze`, {
    method: "POST",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to analyze ideas");
  }
  return res.json();
}

export function subscribeToSession(
  idOrCode: string,
  onUpdate: (data: SessionData) => void,
  onError?: (err: any) => void
): () => void {
  const eventSource = new EventSource(`${API_BASE}/sessions/${encodeURIComponent(idOrCode)}/stream`);

  eventSource.onmessage = (event) => {
    try {
      const data: SessionData = JSON.parse(event.data);
      onUpdate(data);
    } catch (e) {
      console.error("Failed to parse SSE payload", e);
    }
  };

  eventSource.onerror = (err) => {
    console.warn("SSE connection issue, falling back to polling", err);
    if (onError) onError(err);
  };

  return () => {
    eventSource.close();
  };
}
