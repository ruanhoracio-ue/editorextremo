import { createContext, useContext } from "react";
import { DemoApi } from "./demo";
import type { Account, Profile } from "./types";
import { ZernioApi, type Api } from "./zernio";

// A chave fica só no navegador de quem a colou (localStorage).
// Ela nunca vai para o código do app nem para outro servidor além do Zernio.
const K = { key: "dmx.apiKey", demo: "dmx.demo", profile: "dmx.profileId", account: "dmx.accountId" };

export type Stored = { apiKey: string | null; demo: boolean; profileId: string | null; accountId: string | null };

export function readStored(): Stored {
  return {
    apiKey: localStorage.getItem(K.key),
    demo: localStorage.getItem(K.demo) === "1",
    profileId: localStorage.getItem(K.profile),
    accountId: localStorage.getItem(K.account),
  };
}

export function storeKey(apiKey: string) {
  localStorage.setItem(K.key, apiKey);
  localStorage.removeItem(K.demo);
}
export function storeDemo() {
  localStorage.setItem(K.demo, "1");
  localStorage.removeItem(K.key);
}
export function storeProfile(id: string) {
  localStorage.setItem(K.profile, id);
}
export function storeAccount(id: string | null) {
  if (id) localStorage.setItem(K.account, id);
  else localStorage.removeItem(K.account);
}
export function clearSession() {
  Object.values(K).forEach((k) => localStorage.removeItem(k));
}

export function makeApi(s: Stored): Api | null {
  if (s.demo) return new DemoApi();
  if (s.apiKey) return new ZernioApi(s.apiKey);
  return null;
}

export type Session = {
  api: Api;
  profile: Profile;
  accounts: Account[];
  account: Account | null;
  selectAccount: (id: string) => void;
  refreshAccounts: () => Promise<void>;
  logout: () => void;
  toast: (msg: string, tone?: "ok" | "error") => void;
};

export const SessionCtx = createContext<Session | null>(null);

export function useSession(): Session {
  const s = useContext(SessionCtx);
  if (!s) throw new Error("useSession fora do provider");
  return s;
}
