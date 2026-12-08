// Tipos das respostas da API do Zernio usadas pelo app (subconjunto do que a API devolve).

export type Profile = {
  _id: string;
  name: string;
  isDefault?: boolean;
  accountCount?: number;
};

export type Account = {
  _id: string;
  platform: string;
  profileId?: string | { _id: string };
  username?: string;
  displayName?: string;
  profilePicture?: string | null;
  profileUrl?: string;
  isActive?: boolean;
  needsReconnection?: boolean;
  followersCount?: number;
};

export type ExternalPost = {
  platformPostId: string;
  platformPostUrl?: string;
  content?: string;
  publishedAt?: string;
  mediaType?: string;
  mediaProductType?: string;
  thumbnailUrl?: string;
  mediaItems?: { url?: string; thumbnailUrl?: string; type?: string }[];
  analytics?: { likes?: number; comments?: number; views?: number };
};

export type Trigger = "comment" | "story_reply" | "story_mention" | "live_comment";
export type MatchMode = "contains" | "word" | "exact";

export type DmButton = { type: "url" | "postback"; title: string; url?: string; payload?: string };

export type Audience = {
  followerStatus?: "any" | "follower" | "non_follower";
  minFollowerCount?: number;
  whenUnknown?: "send" | "skip" | "verify";
  tapToUnlock?: boolean;
};

export type FollowGate = {
  message?: string;
  buttonLabel?: string;
  profileButtonLabel?: string;
  notFollowingMessage?: string;
};

export type AutomationStats = {
  triggered?: number;
  dmsSent?: number;
  dmsFailed?: number;
  uniqueContacts?: number;
  linkClicks?: number;
  uniqueClicks?: number;
  followGateSent?: number;
  followGatePassed?: number;
};

/** Campos que o app envia ao criar/editar uma automação. */
export type AutomationInput = {
  name: string;
  trigger: Trigger;
  platformPostId?: string | null;
  postTitle?: string;
  keywords: string[];
  matchMode: MatchMode;
  excludeKeywords?: string[];
  typoTolerance?: boolean;
  dmMessage: string;
  dmMessageVariations?: string[];
  buttons?: DmButton[];
  commentReply?: string;
  commentReplyVariations?: string[];
  publicReplyPolicy?: "after_dm" | "always";
  audience?: Audience;
  followGate?: FollowGate;
  repeatPolicy?: { mode: "once" | "every_comment"; cooldownHours?: number };
  dmDelaySeconds?: number;
  actions?: { likeComment?: boolean; hideComment?: boolean };
  alsoMatchInDms?: boolean;
  dmMedia?: { type: "image" | "video" | "audio" | "file"; url: string } | null;
  linkTracking?: boolean;
  isActive?: boolean;
};

export type Automation = AutomationInput & {
  id: string;
  accountId: string;
  platform?: string;
  stats?: AutomationStats;
  createdAt?: string;
};

export type LogStatus = "pending" | "sent" | "failed" | "skipped" | "gated";

export type AutomationLog = {
  id: string;
  commenterName?: string | null;
  commenterUsername?: string | null;
  commentText?: string | null;
  source?: string | null;
  status: LogStatus;
  error?: string | null;
  commentReplyStatus?: string | null;
  clickCount?: number;
  clickedAt?: string | null;
  createdAt: string;
};

export type LogsPage = {
  logs: AutomationLog[];
  total: number;
  misses?: { total: number; samples: { commentText?: string | null; commenterName?: string | null; at?: string }[] };
};
