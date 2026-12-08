import { ArrowSquareOut, InstagramLogo, Plus, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { Avatar, Badge, Button, Card, Empty } from "../components/ui";
import { useSession } from "../lib/session";

/** Abre o login do Instagram. Dentro de um iframe (prévia do Lovable) abre em nova aba. */
export function useConnectInstagram() {
  const { api, profile, toast } = useSession();
  const [loading, setLoading] = useState(false);
  async function connect(reconnectAccountId?: string) {
    setLoading(true);
    try {
      const back = window.location.origin + window.location.pathname;
      const url = await api.connectInstagramUrl(profile._id, back, reconnectAccountId);
      const inIframe = window.self !== window.top;
      if (inIframe) window.open(url, "_blank", "noopener");
      else window.location.href = url;
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }
  return { connect, loading };
}

export function Accounts() {
  const { accounts, account, selectAccount } = useSession();
  const { connect, loading } = useConnectInstagram();

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-heading-xl text-ink">Instagram</h1>
          <p className="mt-1 text-body-sm text-mute">A conta precisa ser profissional (Criador de conteúdo ou Empresa).</p>
        </div>
        {accounts.length > 0 && (
          <Button onClick={() => connect()} loading={loading} icon={<Plus size={16} />}>
            Conectar outra conta
          </Button>
        )}
      </header>

      {accounts.length === 0 ? (
        <Empty icon={<InstagramLogo size={22} weight="fill" />} title="Conecte seu Instagram">
          Você vai fazer login no Instagram e autorizar o envio de mensagens. É o login oficial do Instagram: o app não vê sua senha.
          <div className="mt-4">
            <Button variant="shiny" onClick={() => connect()} loading={loading} icon={<InstagramLogo size={16} />}>
              Conectar Instagram
            </Button>
          </div>
        </Empty>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {accounts.map((a) => {
            const selected = a._id === account?._id;
            return (
              <Card key={a._id} className={selected ? "border-emerald-500 p-4" : "p-4"}>
                <div className="flex items-center gap-3">
                  <Avatar src={a.profilePicture} name={a.displayName || a.username} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-heading-sm text-ink">{a.displayName || a.username}</div>
                    <div className="text-caption text-mute">
                      @{a.username}
                      {a.followersCount != null && ` · ${a.followersCount.toLocaleString("pt-BR")} seguidores`}
                    </div>
                  </div>
                  {a.needsReconnection ? <Badge tone="warning">Reconectar</Badge> : selected ? <Badge tone="emerald">Em uso</Badge> : null}
                </div>
                {a.needsReconnection && (
                  <div className="mt-3 flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-caption text-warning-deep">
                    <Warning size={14} className="mt-0.5 shrink-0" />O Instagram desconectou esta conta (senha trocada ou permissão expirada). Reconecte para as automações voltarem a funcionar.
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {!selected && (
                    <Button size="sm" onClick={() => selectAccount(a._id)}>
                      Usar esta conta
                    </Button>
                  )}
                  {a.needsReconnection && (
                    <Button size="sm" variant="brand" onClick={() => connect(a._id)} loading={loading}>
                      Reconectar
                    </Button>
                  )}
                  {a.username && (
                    <a
                      href={a.profileUrl || `https://instagram.com/${a.username}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-mute hover:bg-ink/5 hover:text-ink"
                    >
                      Ver perfil <ArrowSquareOut size={13} />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="p-5">
        <h2 className="text-heading-sm text-ink">Antes de conectar, confira</h2>
        <ul className="mt-3 flex list-inside list-disc flex-col gap-1.5 text-body-sm text-body">
          <li>Sua conta do Instagram é profissional (Configurações → Tipo de conta e ferramentas).</li>
          <li>
            No Instagram, em Configurações → Mensagens e respostas aos stories → Controles de mensagens, a opção <b>Permitir acesso às mensagens</b> está ativada.
          </li>
          <li>Você está logado no Instagram certo neste navegador (o login usa a conta aberta).</li>
        </ul>
      </Card>
    </div>
  );
}
