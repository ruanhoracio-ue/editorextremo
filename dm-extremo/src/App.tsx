import { CheckCircle, GearSix, InstagramLogo, Lightning, Moon, Sun, WarningCircle } from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Logo } from "./components/Logo";
import { Avatar, Button, cx, Spinner } from "./components/ui";
import type { Draft } from "./lib/draft";
import {
  clearSession,
  makeApi,
  readStored,
  SessionCtx,
  storeAccount,
  storeDemo,
  storeKey,
  storeProfile,
  type Session,
} from "./lib/session";
import type { Account, Profile } from "./lib/types";
import { Accounts } from "./screens/Accounts";
import { Automations } from "./screens/Automations";
import { Builder } from "./screens/Builder";
import { Settings } from "./screens/Settings";
import { Setup } from "./screens/Setup";

type Tab = "automations" | "accounts" | "settings";
type Toast = { id: number; msg: string; tone: "ok" | "error" };

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };
  return { dark, toggle };
}

/** Lê o retorno do login do Instagram (?connected=… ou ?error=…) e limpa a URL. */
function readConnectReturn(): Toast | null {
  const q = new URLSearchParams(window.location.search);
  let t: Toast | null = null;
  if (q.get("connected")) t = { id: Date.now(), msg: `Instagram ${q.get("username") ? "@" + q.get("username") + " " : ""}conectado!`, tone: "ok" };
  else if (q.get("error")) t = { id: Date.now(), msg: `Não foi possível conectar: ${q.get("error_message") || q.get("error")}`, tone: "error" };
  if (t) window.history.replaceState(null, "", window.location.pathname);
  return t;
}

export default function App() {
  const [stored, setStored] = useState(readStored);
  const api = useMemo(() => makeApi(stored), [stored]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string | null>(stored.accountId);
  const [bootError, setBootError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("automations");
  const [builder, setBuilder] = useState<{ draft: Draft; id: string | null; key: number } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const theme = useTheme();

  const toast = useCallback((msg: string, tone: "ok" | "error" = "ok") => {
    const t = { id: Date.now() + Math.random(), msg, tone };
    setToasts((x) => [...x, t]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== t.id)), 4500);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setProfile(null);
    setAccounts([]);
    setBuilder(null);
    setTab("automations");
    setStored(readStored());
  }, []);

  // Inicialização: perfil do Zernio + contas de Instagram
  useEffect(() => {
    if (!api) return;
    let cancel = false;
    const ret = readConnectReturn();
    (async () => {
      try {
        const profiles = await api.listProfiles();
        let p = profiles.find((x) => x._id === stored.profileId) || profiles.find((x) => x.isDefault) || profiles[0];
        if (!p) p = await api.createProfile("Meu Instagram");
        const accs = await api.listAccounts(p._id);
        if (cancel) return;
        storeProfile(p._id);
        setProfile(p);
        setAccounts(accs);
        const keep = accs.find((a) => a._id === accountId) || accs.find((a) => !a.needsReconnection) || accs[0] || null;
        setAccountId(keep?._id ?? null);
        storeAccount(keep?._id ?? null);
        if (!accs.length) setTab("accounts");
        if (ret) toast(ret.msg, ret.tone);
      } catch (e: any) {
        if (cancel) return;
        if (e.status === 401) {
          clearSession();
          setBootError(e.message);
          setStored(readStored());
        } else setBootError(e.message);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const refreshAccounts = useCallback(async () => {
    if (!api || !profile) return;
    setAccounts(await api.listAccounts(profile._id));
  }, [api, profile]);

  const account = accounts.find((a) => a._id === accountId) ?? null;

  const session: Session | null =
    api && profile
      ? {
          api,
          profile,
          accounts,
          account,
          selectAccount: (id) => {
            setAccountId(id);
            storeAccount(id);
            toast("Conta selecionada");
          },
          refreshAccounts,
          logout,
          toast,
        }
      : null;

  const toastStack = (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cx(
            "animate-fade-in pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-medium shadow-lg",
            t.tone === "ok" ? "bg-inverse text-on-inverse" : "bg-danger-deep text-white",
          )}
        >
          {t.tone === "ok" ? <CheckCircle size={16} weight="fill" className="text-emerald-400" /> : <WarningCircle size={16} weight="fill" />}
          {t.msg}
        </div>
      ))}
    </div>
  );

  if (!api)
    return (
      <>
        <Setup
          initialError={bootError}
          onKey={(k) => {
            storeKey(k);
            setBootError(null);
            setStored(readStored());
          }}
          onDemo={() => {
            storeDemo();
            setBootError(null);
            setStored(readStored());
          }}
        />
        {toastStack}
      </>
    );

  if (!session)
    return (
      <div className="grid min-h-screen place-items-center px-6">
        {bootError ? (
          <div className="flex max-w-sm flex-col items-center gap-4 text-center">
            <WarningCircle size={32} className="text-danger-deep" />
            <p className="text-body-md text-body">{bootError}</p>
            <div className="flex gap-2">
              <Button onClick={() => window.location.reload()}>Tentar de novo</Button>
              <Button variant="ghost" onClick={logout}>
                Trocar chave
              </Button>
            </div>
          </div>
        ) : (
          <Spinner label="Conectando ao Zernio…" />
        )}
      </div>
    );

  const nav: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "automations", label: "Automações", icon: <Lightning size={18} /> },
    { id: "accounts", label: "Instagram", icon: <InstagramLogo size={18} /> },
    { id: "settings", label: "Ajustes", icon: <GearSix size={18} /> },
  ];

  return (
    <SessionCtx.Provider value={session}>
      {api.demo && (
        <div className="bg-brand-gradient px-4 py-1.5 text-center text-[12.5px] font-medium text-white">
          Modo demonstração: dados de exemplo, nada é enviado.{" "}
          <button type="button" onClick={logout} className="cursor-pointer underline underline-offset-2">
            Conectar minha conta
          </button>
        </div>
      )}
      <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col md:flex-row">
        {/* Menu lateral */}
        <aside className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline px-4 py-3 md:sticky md:top-0 md:h-screen md:w-60 md:flex-col md:items-stretch md:justify-start md:gap-6 md:border-b-0 md:border-r md:px-4 md:py-6">
          <div className="hidden md:block md:px-2">
            <Logo />
          </div>
          <div className="md:hidden">
            <Logo compact />
          </div>
          <nav className="flex gap-1 md:flex-col" aria-label="Principal">
            {nav.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-label={n.label}
                aria-current={tab === n.id && !builder ? "page" : undefined}
                onClick={() => {
                  setBuilder(null);
                  setTab(n.id);
                }}
                className={cx(
                  "flex h-9 cursor-pointer items-center gap-2.5 rounded-full px-3 text-[14px] font-medium transition-colors",
                  tab === n.id && !builder ? "bg-ink/[0.06] text-ink" : "text-mute hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                {n.icon}
                <span className="hidden sm:inline">{n.label}</span>
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 md:mt-auto md:flex-col md:items-stretch">
            {account && (
              <button
                type="button"
                onClick={() => {
                  setBuilder(null);
                  setTab("accounts");
                }}
                className="hidden cursor-pointer items-center gap-2.5 rounded-lg border border-hairline p-2 text-left hover:border-hairline-strong md:flex"
              >
                <Avatar src={account.profilePicture} name={account.displayName || account.username} size={30} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink">@{account.username}</span>
                  <span className="block text-[11px] text-mute">{account.needsReconnection ? "Precisa reconectar" : "Conectado"}</span>
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={theme.toggle}
              aria-label={theme.dark ? "Usar tema claro" : "Usar tema escuro"}
              className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-[13px] text-mute hover:bg-ink/[0.04] hover:text-ink"
            >
              {theme.dark ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden md:inline">{theme.dark ? "Tema claro" : "Tema escuro"}</span>
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {account?.needsReconnection && !builder && tab !== "accounts" && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-deep/30 bg-warning-soft px-4 py-3 text-body-sm text-warning-deep">
              <span>O Instagram desconectou @{account.username}. As automações estão paradas até você reconectar.</span>
              <Button size="sm" onClick={() => setTab("accounts")}>
                Reconectar
              </Button>
            </div>
          )}
          {builder ? (
            <Builder
              key={builder.key}
              initial={builder.draft}
              editingId={builder.id}
              onClose={() => {
                setBuilder(null);
                setTab("automations");
              }}
            />
          ) : tab === "automations" ? (
            <Automations onOpenBuilder={(draft, id) => setBuilder({ draft, id, key: Date.now() })} />
          ) : tab === "accounts" ? (
            <Accounts />
          ) : (
            <Settings />
          )}
        </main>
      </div>
      {toastStack}
    </SessionCtx.Provider>
  );
}
