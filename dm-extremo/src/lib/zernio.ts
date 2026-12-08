import type { Account, Automation, AutomationInput, ExternalPost, LogsPage, LogStatus, Profile } from "./types";

/**
 * O que o app precisa da API. Existem duas implementações:
 * - ZernioApi: fala com a API real do Zernio usando a chave do aluno;
 * - DemoApi (demo.ts): dados de exemplo, para conhecer o app sem conectar nada.
 */
export interface Api {
  readonly demo: boolean;
  listProfiles(): Promise<Profile[]>;
  createProfile(name: string): Promise<Profile>;
  listAccounts(profileId: string): Promise<Account[]>;
  /** Devolve a URL de login do Instagram; depois do login o Instagram volta para `redirectUrl`. */
  connectInstagramUrl(profileId: string, redirectUrl: string, reconnectAccountId?: string): Promise<string>;
  listPosts(accountId: string): Promise<ExternalPost[]>;
  listAutomations(profileId: string): Promise<Automation[]>;
  createAutomation(profileId: string, accountId: string, input: AutomationInput): Promise<Automation>;
  updateAutomation(id: string, patch: Partial<AutomationInput>): Promise<Automation>;
  deleteAutomation(id: string): Promise<void>;
  listLogs(id: string, opts?: { status?: LogStatus; skip?: number; limit?: number }): Promise<LogsPage>;
}

/** Erro já traduzido para mostrar na tela. */
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// A API do Zernio aceita chamadas direto do navegador (CORS liberado),
// então o app não precisa de servidor próprio.
const BASE = "https://zernio.com/api/v1";

function friendly(status: number, code: string | undefined, raw: string): string {
  if (status === 401) return "Chave do Zernio inválida ou revogada. Confira em Ajustes.";
  if (status === 403) return "Sua chave do Zernio não tem permissão para isso. Crie uma chave com acesso completo.";
  if (status === 409) return "Esse post já tem uma automação ativa. Pause a outra antes de ativar esta.";
  if (status === 429) return "Muitas requisições em pouco tempo. Espere alguns segundos e tente de novo.";
  if (status >= 500) return "O Zernio está instável agora. Tente de novo em instantes.";
  if (code === "platform_not_supported") return "Essa conta não suporta automações de comentário.";
  return raw || `Erro ${status}`;
}

export class ZernioApi implements Api {
  readonly demo = false;
  constructor(private readonly key: string) {}

  private async req<T>(method: string, path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(BASE + path, {
        method,
        headers: {
          Authorization: `Bearer ${this.key}`,
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiError("Sem conexão com o Zernio. Verifique sua internet.", 0);
    }
    const text = await res.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      /* resposta sem JSON */
    }
    if (!res.ok) {
      const raw = typeof data?.error === "string" ? data.error : data?.error?.message || data?.message || "";
      const code = data?.code || data?.error?.code;
      throw new ApiError(friendly(res.status, code, raw), res.status, code);
    }
    return data as T;
  }

  async listProfiles() {
    const r = await this.req<{ profiles: Profile[] }>("GET", "/profiles");
    return r.profiles ?? [];
  }

  async createProfile(name: string) {
    const r = await this.req<{ profile?: Profile } & Profile>("POST", "/profiles", { name });
    return r.profile ?? r;
  }

  async listAccounts(profileId: string) {
    const q = new URLSearchParams({ profileId, platform: "instagram" });
    const r = await this.req<{ accounts: Account[] }>("GET", `/accounts?${q}`);
    return r.accounts ?? [];
  }

  async connectInstagramUrl(profileId: string, redirectUrl: string, reconnectAccountId?: string) {
    const q = new URLSearchParams({ profileId, redirect_url: redirectUrl });
    if (reconnectAccountId) q.set("reconnectAccountId", reconnectAccountId);
    const r = await this.req<{ authUrl: string }>("GET", `/connect/instagram?${q}`);
    return r.authUrl;
  }

  async listPosts(accountId: string) {
    const q = new URLSearchParams({ accountId, limit: "48" });
    const r = await this.req<{ posts: ExternalPost[] }>("GET", `/external-posts?${q}`);
    return r.posts ?? [];
  }

  async listAutomations(profileId: string) {
    const r = await this.req<{ automations: Automation[] }>("GET", `/comment-automations?profileId=${encodeURIComponent(profileId)}`);
    return r.automations ?? [];
  }

  async createAutomation(profileId: string, accountId: string, input: AutomationInput) {
    const r = await this.req<{ automation: Automation }>("POST", "/comment-automations", { profileId, accountId, ...input });
    return r.automation;
  }

  async updateAutomation(id: string, patch: Partial<AutomationInput>) {
    const r = await this.req<{ automation: Automation }>("PATCH", `/comment-automations/${encodeURIComponent(id)}`, patch);
    return r.automation;
  }

  async deleteAutomation(id: string) {
    await this.req("DELETE", `/comment-automations/${encodeURIComponent(id)}`);
  }

  async listLogs(id: string, opts: { status?: LogStatus; skip?: number; limit?: number } = {}) {
    const q = new URLSearchParams({ limit: String(opts.limit ?? 50), skip: String(opts.skip ?? 0) });
    if (opts.status) q.set("status", opts.status);
    const r = await this.req<{ logs: LogsPage["logs"]; pagination?: { total: number }; misses?: LogsPage["misses"] }>(
      "GET",
      `/comment-automations/${encodeURIComponent(id)}/logs?${q}`,
    );
    return { logs: r.logs ?? [], total: r.pagination?.total ?? r.logs?.length ?? 0, misses: r.misses };
  }
}
