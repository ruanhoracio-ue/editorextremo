import type { Account, Automation, AutomationInput, AutomationLog, ExternalPost, LogsPage, LogStatus, Profile } from "./types";
import type { Api } from "./zernio";

// Modo demonstração: dados de exemplo guardados só neste navegador.
// Serve para o aluno conhecer o app (e para gravar aulas) sem conectar nada.

const KEY = "dmx.demo.automations";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function thumb(label: string, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><text x="32" y="440" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="white">${label}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const PROFILE: Profile = { _id: "demo-profile", name: "Meu Instagram", isDefault: true };
const ACCOUNT: Account = {
  _id: "demo-account",
  platform: "instagram",
  username: "seu.perfil",
  displayName: "Seu Perfil",
  isActive: true,
  followersCount: 12480,
};

const POSTS: ExternalPost[] = [
  ["5 erros no Reels", "#0f766e", "#10b981", "Reels", 312],
  ["Guia grátis: roteiro", "#1e293b", "#475569", "Reels", 187],
  ["Bastidores da gravação", "#7c2d12", "#f97316", "Carrossel", 64],
  ["Como editar no celular", "#312e81", "#6366f1", "Reels", 241],
  ["Antes x depois", "#831843", "#ec4899", "Carrossel", 38],
  ["Aula ao vivo amanhã", "#064e3b", "#34d399", "Imagem", 22],
].map(([label, a, b, type, comments], i) => ({
  platformPostId: `demo-post-${i + 1}`,
  content: `${label} — comenta a palavra-chave que eu te mando no direct!`,
  publishedAt: new Date(Date.now() - (i + 1) * 86400000 * 2).toISOString(),
  mediaType: type === "Imagem" ? "IMAGE" : type === "Carrossel" ? "CAROUSEL_ALBUM" : "VIDEO",
  mediaProductType: type === "Reels" ? "REELS" : "FEED",
  thumbnailUrl: thumb(String(label), String(a), String(b)),
  analytics: { comments: Number(comments), likes: Number(comments) * 9 },
}));

const SEED: Automation[] = [
  {
    id: "demo-auto-1",
    accountId: ACCOUNT._id,
    platform: "instagram",
    name: "Guia grátis de roteiro",
    trigger: "comment",
    platformPostId: "demo-post-2",
    postTitle: "Guia grátis: roteiro",
    keywords: ["ROTEIRO", "EU QUERO"],
    matchMode: "contains",
    typoTolerance: false,
    dmMessage: "Oi {{first_name}}! 🎬 Aqui está o guia de roteiro que eu prometi. É só tocar no botão:",
    buttons: [{ type: "url", title: "Baixar o guia", url: "https://exemplo.com/guia" }],
    commentReply: "Te mandei no direct, {{first_name}}! 📩",
    commentReplyVariations: ["Corre no direct que já chegou! 🚀", "Enviado! Confere sua DM 😉"],
    publicReplyPolicy: "after_dm",
    audience: { followerStatus: "any", whenUnknown: "send" },
    repeatPolicy: { mode: "once" },
    isActive: true,
    stats: { triggered: 187, dmsSent: 181, dmsFailed: 6, uniqueContacts: 179, linkClicks: 122, uniqueClicks: 109 },
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "demo-auto-2",
    accountId: ACCOUNT._id,
    platform: "instagram",
    name: "Story: quero a aula",
    trigger: "story_reply",
    platformPostId: null,
    keywords: ["AULA"],
    matchMode: "word",
    dmMessage: "Fechado, {{first_name}}! A aula ao vivo é amanhã às 20h. Salva o link:",
    buttons: [{ type: "url", title: "Entrar na aula", url: "https://exemplo.com/aula" }],
    audience: { followerStatus: "follower", whenUnknown: "verify" },
    followGate: {
      message: "Antes de te mandar o link: você já me segue? Toca no botão quando seguir 👇",
      buttonLabel: "Já sigo!",
      notFollowingMessage: "Ainda não achei seu follow 😅 Segue o perfil e toca de novo!",
    },
    repeatPolicy: { mode: "once" },
    isActive: false,
    stats: { triggered: 46, dmsSent: 39, dmsFailed: 0, uniqueContacts: 41, linkClicks: 30, followGateSent: 12, followGatePassed: 9 },
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
];

const NAMES = [
  ["Maria Souza", "mariasouza", "EU QUERO 🙏"],
  ["João Pedro", "jp.edits", "roteiro"],
  ["Ana Clara", "anaclara.cria", "Quero o roteiro!!"],
  ["Lucas Lima", "lucaslima", "ROTEIRO"],
  ["Bia Ferreira", "biaferreira_", "eu quero"],
  ["Rafa Melo", "rafamelo", "manda o roteiro"],
  ["Carla Dias", "carladias.mkt", "EU QUERO"],
  ["Thiago R.", "thiagor", "roteiroo"],
];
const STATUSES: LogStatus[] = ["sent", "sent", "sent", "failed", "sent", "skipped", "sent", "gated"];

function load(): Automation[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignora */
  }
  return structuredClone(SEED);
}
function save(list: Automation[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function resetDemo() {
  localStorage.removeItem(KEY);
}

export class DemoApi implements Api {
  readonly demo = true;

  async listProfiles() {
    await wait();
    return [PROFILE];
  }
  async createProfile() {
    return PROFILE;
  }
  async listAccounts() {
    await wait();
    return [ACCOUNT];
  }
  async connectInstagramUrl(_profileId: string, redirectUrl: string) {
    await wait(400);
    const u = new URL(redirectUrl);
    u.searchParams.set("connected", "instagram");
    u.searchParams.set("username", ACCOUNT.username!);
    return u.toString();
  }
  async listPosts() {
    await wait(350);
    return POSTS;
  }
  async listAutomations() {
    await wait();
    return load();
  }
  async createAutomation(_profileId: string, accountId: string, input: AutomationInput) {
    await wait(400);
    const list = load();
    const a: Automation = {
      ...input,
      id: `demo-auto-${Date.now()}`,
      accountId,
      platform: "instagram",
      isActive: input.isActive ?? true,
      stats: { triggered: 0, dmsSent: 0, dmsFailed: 0, uniqueContacts: 0, linkClicks: 0 },
      createdAt: new Date().toISOString(),
    };
    if (a.isActive && a.platformPostId && list.some((x) => x.isActive && x.platformPostId === a.platformPostId)) {
      const { ApiError } = await import("./zernio");
      throw new ApiError("Esse post já tem uma automação ativa. Pause a outra antes de ativar esta.", 409);
    }
    save([a, ...list]);
    return a;
  }
  async updateAutomation(id: string, patch: Partial<AutomationInput>) {
    await wait(300);
    const list = load();
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) throw new Error("Automação não encontrada");
    list[i] = { ...list[i], ...patch };
    save(list);
    return list[i];
  }
  async deleteAutomation(id: string) {
    await wait(300);
    save(load().filter((x) => x.id !== id));
  }
  async listLogs(id: string, opts: { status?: LogStatus } = {}): Promise<LogsPage> {
    await wait(350);
    const a = load().find((x) => x.id === id);
    const n = Math.min(a?.stats?.triggered ?? 0, 8);
    let logs: AutomationLog[] = Array.from({ length: n }, (_, i) => {
      const [name, user, text] = NAMES[i % NAMES.length];
      const status = STATUSES[i % STATUSES.length];
      return {
        id: `${id}-log-${i}`,
        commenterName: name,
        commenterUsername: user,
        commentText: text,
        source: a?.trigger ?? "comment",
        status,
        error: status === "failed" ? "A pessoa restringe mensagens de contas que ela não segue." : null,
        commentReplyStatus: status === "sent" ? "sent" : "skipped",
        clickCount: status === "sent" && i % 3 !== 2 ? 1 + (i % 2) : 0,
        createdAt: new Date(Date.now() - i * 3600000 * 3).toISOString(),
      };
    });
    if (opts.status) logs = logs.filter((l) => l.status === opts.status);
    return {
      logs,
      total: logs.length,
      misses: n ? { total: 14, samples: [{ commentText: "que legal!", commenterName: "Paula" }, { commentText: "🔥🔥🔥", commenterName: "Dani" }] } : undefined,
    };
  }
}
