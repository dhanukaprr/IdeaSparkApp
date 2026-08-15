export type IdeaCategory =
  | 'Product / Service'
  | 'Customer Experience'
  | 'Marketing'
  | 'Process'
  | 'Technology'
  | 'Business Model';

export interface IdeaItem {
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
  isRevealed?: boolean;
}

export interface SessionParticipant {
  id: string;
  name: string;
  joinedAt: number;
  lastActive: number;
  votesRemaining: number;
  submittedIdeaIds: string[];
}

export interface AiEvaluation {
  mostCreativeIdeaId?: string;
  mostCreativeReason?: string;
  mostPracticalIdeaId?: string;
  mostPracticalReason?: string;
  highestPotentialIdeaId?: string;
  highestPotentialReason?: string;
  executiveSummary?: string;
  categoryInsights?: { category: IdeaCategory; takeaway: string }[];
  discussionPrompts?: string[];
}

export interface SessionData {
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
  ideas: IdeaItem[];
  participantsCount: number;
  aiEvaluation?: AiEvaluation;
}

export interface BusinessItem {
  id: string;
  name: string;
  description: string;
  challenge: string;
  industry?: string;
  createdAt: number;
  isDefault?: boolean;
}

export interface CategoryMeta {
  name: IdeaCategory;
  shortLabel: string;
  emoji: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  badgeBg: string;
  description: string;
}

export const CATEGORIES_CONFIG: Record<IdeaCategory, CategoryMeta> = {
  'Product / Service': {
    name: 'Product / Service',
    shortLabel: 'Product',
    emoji: '🚀',
    color: '#0284C7', // Sky blue
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    textColor: 'text-sky-700',
    badgeBg: 'bg-sky-100 text-sky-700 border-transparent',
    description: 'Core features, offerings, packaging, or new additions.',
  },
  'Customer Experience': {
    name: 'Customer Experience',
    shortLabel: 'Experience',
    emoji: '❤️',
    color: '#9333EA', // Purple
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    badgeBg: 'bg-purple-100 text-purple-700 border-transparent',
    description: 'Touchpoints, hospitality, service speed, and delight.',
  },
  'Marketing': {
    name: 'Marketing',
    shortLabel: 'Marketing',
    emoji: '📣',
    color: '#DB2777', // Pink
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    textColor: 'text-pink-700',
    badgeBg: 'bg-pink-100 text-pink-700 border-transparent',
    description: 'Virality, storytelling, campaigns, referrals, channels.',
  },
  'Process': {
    name: 'Process',
    shortLabel: 'Process',
    emoji: '⚙️',
    color: '#16A34A', // Green
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    textColor: 'text-green-700',
    badgeBg: 'bg-green-100 text-green-700 border-transparent',
    description: 'Operations, workflows, speed, reduction of waste/friction.',
  },
  'Technology': {
    name: 'Technology',
    shortLabel: 'Tech',
    emoji: '⚡',
    color: '#D97706', // Amber
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-700',
    badgeBg: 'bg-amber-100 text-amber-800 border-transparent',
    description: 'Apps, automation, IoT, QR systems, digital tools.',
  },
  'Business Model': {
    name: 'Business Model',
    shortLabel: 'Business Model',
    emoji: '💼',
    color: '#2563EB', // Blue
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    badgeBg: 'bg-blue-100 text-blue-800 border-transparent',
    description: 'Pricing, subscriptions, partnerships, monetization.',
  },
};
