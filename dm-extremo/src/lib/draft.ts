import type { Automation, AutomationInput, MatchMode, Trigger } from "./types";

/** Estado do formulário do criador de automações (mais amigável que o formato da API). */
export type Draft = {
  name: string;
  trigger: Trigger;
  scope: "post" | "any";
  platformPostId: string | null;
  postTitle: string;
  postThumb?: string;
  keywords: string[];
  matchMode: MatchMode;
  excludeKeywords: string[];
  typoTolerance: boolean;
  dmMessage: string;
  dmVariations: string[];
  buttons: { title: string; url: string }[];
  replyEnabled: boolean;
  commentReply: string;
  replyVariations: string[];
  replyAlways: boolean;
  gate: "none" | "followers" | "tap";
  gateMessage: string;
  gateButton: string;
  notFollowingMessage: string;
  repeat: "once" | "every_comment";
  cooldownHours: number;
  dmDelayMinutes: number;
  hideComment: boolean;
  alsoMatchInDms: boolean;
  mediaUrl: string;
  mediaType: "image" | "video" | "audio" | "file";
  isActive: boolean;
};

export const LIMITS = {
  buttonTitle: 20,
  dmWithButtons: 640,
  dm: 1000,
  gateMessage: 640,
  buttons: 3,
  variations: 5,
};

// Textos padrão em português para o "portão" (o Zernio usaria inglês se ficasse vazio).
export const GATE_DEFAULTS = {
  followers: {
    message: "Esse conteúdo é só para quem me segue 💚 Já me segue? Toque no botão para liberar!",
    button: "Já sigo!",
    notFollowing: "Ainda não encontrei seu follow 😅 Segue o perfil e toque no botão de novo.",
  },
  tap: {
    message: "Toque no botão abaixo para receber 👇",
    button: "Quero receber",
  },
};

export function emptyDraft(): Draft {
  return {
    name: "",
    trigger: "comment",
    scope: "post",
    platformPostId: null,
    postTitle: "",
    keywords: [],
    matchMode: "contains",
    excludeKeywords: [],
    typoTolerance: false,
    dmMessage: "",
    dmVariations: [],
    buttons: [],
    replyEnabled: true,
    commentReply: "",
    replyVariations: [],
    replyAlways: false,
    gate: "none",
    gateMessage: "",
    gateButton: "",
    notFollowingMessage: "",
    repeat: "once",
    cooldownHours: 24,
    dmDelayMinutes: 0,
    hideComment: false,
    alsoMatchInDms: false,
    mediaUrl: "",
    mediaType: "image",
    isActive: true,
  };
}

const clean = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);

/** Converte o formulário no corpo que a API do Zernio espera. */
export function draftToInput(d: Draft): AutomationInput {
  const usesPost = (d.trigger === "comment" && d.scope === "post") || false;
  const hasReplyDoor = d.trigger === "comment" || d.trigger === "live_comment";
  const buttons = d.buttons
    .filter((b) => b.title.trim() && b.url.trim())
    .map((b) => ({ type: "url" as const, title: b.title.trim(), url: b.url.trim() }));

  const input: AutomationInput = {
    name: d.name.trim() || "Automação sem nome",
    trigger: d.trigger,
    platformPostId: usesPost ? d.platformPostId : null,
    postTitle: usesPost ? d.postTitle.slice(0, 140) : undefined,
    keywords: d.trigger === "story_mention" ? [] : clean(d.keywords),
    matchMode: d.matchMode,
    excludeKeywords: clean(d.excludeKeywords),
    typoTolerance: d.matchMode === "word" ? d.typoTolerance : false,
    dmMessage: d.dmMessage.trim(),
    dmMessageVariations: clean(d.dmVariations),
    buttons,
    commentReply: hasReplyDoor && d.replyEnabled ? d.commentReply.trim() : "",
    commentReplyVariations: hasReplyDoor && d.replyEnabled ? clean(d.replyVariations) : [],
    publicReplyPolicy: d.replyAlways ? "always" : "after_dm",
    repeatPolicy: d.repeat === "every_comment" ? { mode: "every_comment", cooldownHours: Math.max(1, d.cooldownHours) } : { mode: "once" },
    dmDelaySeconds: Math.max(0, Math.round(d.dmDelayMinutes * 60)),
    actions: { hideComment: hasReplyDoor ? d.hideComment : false },
    alsoMatchInDms: d.trigger !== "story_reply" && d.trigger !== "story_mention" && clean(d.keywords).length > 0 ? d.alsoMatchInDms : false,
    dmMedia: d.mediaUrl.trim() ? { type: d.mediaType, url: d.mediaUrl.trim() } : null,
    isActive: d.isActive,
  };

  if (d.gate === "followers") {
    input.audience = { followerStatus: "follower", whenUnknown: "verify", tapToUnlock: false };
    input.followGate = {
      message: d.gateMessage.trim() || GATE_DEFAULTS.followers.message,
      buttonLabel: d.gateButton.trim() || GATE_DEFAULTS.followers.button,
      notFollowingMessage: d.notFollowingMessage.trim() || GATE_DEFAULTS.followers.notFollowing,
      profileButtonLabel: "Ver perfil",
    };
  } else if (d.gate === "tap") {
    input.audience = { followerStatus: "any", tapToUnlock: true };
    input.followGate = {
      message: d.gateMessage.trim() || GATE_DEFAULTS.tap.message,
      buttonLabel: d.gateButton.trim() || GATE_DEFAULTS.tap.button,
    };
  } else {
    input.audience = { followerStatus: "any", whenUnknown: "send", tapToUnlock: false };
  }
  return input;
}

/** Converte uma automação existente de volta para o formulário (para editar). */
export function automationToDraft(a: Automation): Draft {
  const d = emptyDraft();
  const gate: Draft["gate"] = a.audience?.tapToUnlock
    ? "tap"
    : a.audience?.followerStatus === "follower"
      ? "followers"
      : "none";
  return {
    ...d,
    name: a.name ?? "",
    trigger: a.trigger ?? "comment",
    scope: a.platformPostId ? "post" : "any",
    platformPostId: a.platformPostId ?? null,
    postTitle: a.postTitle ?? "",
    keywords: a.keywords ?? [],
    matchMode: a.matchMode ?? "contains",
    excludeKeywords: a.excludeKeywords ?? [],
    typoTolerance: !!a.typoTolerance,
    dmMessage: a.dmMessage ?? "",
    dmVariations: a.dmMessageVariations ?? [],
    buttons: (a.buttons ?? []).filter((b) => b.type === "url").map((b) => ({ title: b.title, url: b.url ?? "" })),
    replyEnabled: !!a.commentReply,
    commentReply: a.commentReply ?? "",
    replyVariations: a.commentReplyVariations ?? [],
    replyAlways: a.publicReplyPolicy === "always",
    gate,
    gateMessage: a.followGate?.message ?? "",
    gateButton: a.followGate?.buttonLabel ?? "",
    notFollowingMessage: a.followGate?.notFollowingMessage ?? "",
    repeat: a.repeatPolicy?.mode ?? "once",
    cooldownHours: a.repeatPolicy?.cooldownHours ?? 24,
    dmDelayMinutes: Math.round((a.dmDelaySeconds ?? 0) / 60),
    hideComment: !!a.actions?.hideComment,
    alsoMatchInDms: !!a.alsoMatchInDms,
    mediaUrl: a.dmMedia?.url ?? "",
    mediaType: a.dmMedia?.type ?? "image",
    isActive: a.isActive ?? true,
  };
}

/** Problemas que impedem salvar. Lista vazia = pode salvar. */
export function validateDraft(d: Draft): string[] {
  const errs: string[] = [];
  if (!d.name.trim()) errs.push("Dê um nome para a automação.");
  if (d.trigger === "comment" && d.scope === "post" && !d.platformPostId) errs.push("Escolha o post (ou marque “qualquer post”).");
  if (d.trigger === "live_comment" && clean(d.keywords).length === 0) errs.push("Adicione pelo menos uma palavra-chave para a live.");
  if (!d.dmMessage.trim()) errs.push("Escreva a mensagem da DM.");
  const max = d.buttons.length ? LIMITS.dmWithButtons : LIMITS.dm;
  if (d.dmMessage.length > max) errs.push(`A mensagem passou de ${max} caracteres.`);
  d.buttons.forEach((b, i) => {
    if (!b.title.trim() && !b.url.trim()) return;
    if (!b.title.trim()) errs.push(`Botão ${i + 1}: falta o texto.`);
    if (b.title.length > LIMITS.buttonTitle) errs.push(`Botão ${i + 1}: texto com mais de ${LIMITS.buttonTitle} caracteres.`);
    if (!/^https?:\/\/\S+\.\S+/.test(b.url.trim())) errs.push(`Botão ${i + 1}: o link precisa começar com https://`);
  });
  if (d.gate !== "none" && d.gateButton.length > LIMITS.buttonTitle)
    errs.push(`Texto do botão de confirmação com mais de ${LIMITS.buttonTitle} caracteres.`);
  if (d.mediaUrl.trim() && !/^https?:\/\/\S+\.\S+/.test(d.mediaUrl.trim())) errs.push("O link da mídia precisa começar com https://");
  if (d.alsoMatchInDms && clean(d.keywords).length === 0) errs.push("Para responder também por DM, defina uma palavra-chave.");
  return errs;
}

export const TRIGGER_LABEL: Record<Trigger, string> = {
  comment: "Comentário em post",
  story_reply: "Resposta ao story",
  story_mention: "Menção no story",
  live_comment: "Comentário na live",
};

export const MATCH_LABEL: Record<MatchMode, string> = {
  contains: "Contém",
  word: "Palavra exata",
  exact: "Comentário idêntico",
};
