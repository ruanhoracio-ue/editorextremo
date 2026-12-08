import {
  ArrowClockwise,
  ChartBar,
  ChatCircleText,
  DotsThreeVertical,
  Lightning,
  PencilSimple,
  Plus,
  Trash,
  UserCirclePlus,
  SealCheck,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, cx, Empty, Modal, Spinner, Toggle } from "../components/ui";
import { automationToDraft, MATCH_LABEL, TRIGGER_LABEL, type Draft } from "../lib/draft";
import { useSession } from "../lib/session";
import { draftFromTemplate, TEMPLATES } from "../lib/templates";
import type { Automation } from "../lib/types";
import { LogsModal } from "./Logs";

const fmt = (n?: number) => (n ?? 0).toLocaleString("pt-BR");
const pct = (a?: number, b?: number) => (b ? Math.round(((a ?? 0) / b) * 100) + "%" : "—");

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0">
      <div className="text-caption text-mute">{label}</div>
      <div className="font-mono text-[17px] font-medium tabular-nums text-ink" title={hint}>
        {value}
      </div>
    </div>
  );
}

function AutomationCard({
  a,
  onToggle,
  onEdit,
  onDelete,
  onLogs,
  busy,
}: {
  a: Automation;
  onToggle: (v: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
  onLogs: () => void;
  busy: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const s = a.stats ?? {};
  const gate = a.audience?.tapToUnlock ? "tap" : a.audience?.followerStatus === "follower" ? "followers" : null;
  return (
    <Card className={cx("flex flex-col gap-4 p-5 transition-opacity", !a.isActive && "opacity-80")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-heading-sm text-ink">{a.name}</h3>
            {a.isActive ? <Badge tone="emerald">● Ativa</Badge> : <Badge>Pausada</Badge>}
          </div>
          <div className="mt-1 text-caption text-mute">
            {TRIGGER_LABEL[a.trigger] ?? a.trigger}
            {a.trigger === "comment" && (a.platformPostId ? ` · ${a.postTitle || "post específico"}` : " · qualquer post")}
          </div>
        </div>
        <div className="relative flex items-center gap-2">
          <Toggle checked={!!a.isActive} onChange={onToggle} label={a.isActive ? "Pausar automação" : "Ativar automação"} disabled={busy} />
          <button
            type="button"
            aria-label="Mais ações"
            aria-expanded={menu}
            onClick={() => setMenu((x) => !x)}
            onBlur={() => setTimeout(() => setMenu(false), 150)}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-mute hover:bg-ink/5 hover:text-ink"
          >
            <DotsThreeVertical size={18} weight="bold" />
          </button>
          {menu && (
            <div className="absolute right-0 top-9 z-10 w-40 overflow-hidden rounded-lg border border-hairline bg-surface py-1 shadow-lg">
              <button type="button" onMouseDown={onEdit} className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-body-sm text-ink hover:bg-elevated">
                <PencilSimple size={14} /> Editar
              </button>
              <button type="button" onMouseDown={onLogs} className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-body-sm text-ink hover:bg-elevated">
                <ChartBar size={14} /> Relatório
              </button>
              <button type="button" onMouseDown={onDelete} className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-body-sm text-danger-deep hover:bg-elevated">
                <Trash size={14} /> Excluir
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {a.trigger === "story_mention" ? (
          <Badge tone="info">Toda menção</Badge>
        ) : a.keywords?.length ? (
          a.keywords.map((k) => (
            <Badge key={k} tone="info">
              {k}
            </Badge>
          ))
        ) : (
          <Badge tone="warning">Qualquer comentário</Badge>
        )}
        {a.trigger !== "story_mention" && <span className="text-caption text-faint">· {MATCH_LABEL[a.matchMode] ?? a.matchMode}</span>}
        {gate === "followers" && (
          <Badge>
            <UserCirclePlus size={12} /> Só seguidores
          </Badge>
        )}
        {gate === "tap" && (
          <Badge>
            <SealCheck size={12} /> Toque para liberar
          </Badge>
        )}
      </div>

      <p className="line-clamp-2 rounded-lg bg-elevated px-3 py-2 text-body-sm text-body">{a.dmMessage}</p>

      <div className="grid grid-cols-4 gap-3 border-t border-hairline pt-4">
        <Stat label="Disparos" value={fmt(s.triggered)} />
        <Stat label="DMs enviadas" value={fmt(s.dmsSent)} />
        <Stat label="Cliques" value={fmt(s.linkClicks)} />
        <Stat label="Taxa de clique" value={pct(s.uniqueClicks ?? s.linkClicks, s.dmsSent)} hint="Pessoas que clicaram ÷ DMs enviadas" />
      </div>

      <div className="flex gap-2">
        <Button size="sm" onClick={onEdit} icon={<PencilSimple size={14} />}>
          Editar
        </Button>
        <Button size="sm" variant="ghost" onClick={onLogs} icon={<ChartBar size={14} />}>
          Ver quem recebeu
        </Button>
      </div>
    </Card>
  );
}

export function TemplatePicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (d: Draft) => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Nova automação" wide>
      <p className="mb-4 text-body-sm text-mute">Comece por um modelo pronto. Depois é só trocar o texto e o link.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onPick(draftFromTemplate(t))}
            className="group flex cursor-pointer flex-col gap-2 rounded-xl border border-hairline p-4 text-left transition-colors hover:border-emerald-500"
          >
            <span className="text-heading-sm text-ink">{t.title}</span>
            <span className="text-body-sm text-mute">{t.description}</span>
            <span className="mt-1 w-fit rounded-full bg-elevated px-2.5 py-1 text-caption text-body">“{t.example}”</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPick(draftFromTemplate(null))}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-hairline-strong p-4 text-center transition-colors hover:border-emerald-500"
        >
          <Plus size={20} className="text-mute" />
          <span className="text-label text-ink">Começar do zero</span>
        </button>
      </div>
    </Modal>
  );
}

export function Automations({ onOpenBuilder }: { onOpenBuilder: (d: Draft, editingId: string | null) => void }) {
  const { api, profile, account, toast } = useSession();
  const [list, setList] = useState<Automation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [logsFor, setLogsFor] = useState<Automation | null>(null);
  const [confirmDel, setConfirmDel] = useState<Automation | null>(null);

  const load = useCallback(() => {
    setError(null);
    api
      .listAutomations(profile._id)
      .then((all) => setList(all.filter((a) => !account || a.accountId === account._id)))
      .catch((e) => setError(e.message));
  }, [api, profile._id, account]);

  useEffect(load, [load]);

  async function toggle(a: Automation, v: boolean) {
    setBusy(a.id);
    try {
      const updated = await api.updateAutomation(a.id, { isActive: v });
      setList((l) => l?.map((x) => (x.id === a.id ? { ...x, ...updated, isActive: v } : x)) ?? null);
      toast(v ? "Automação ativada" : "Automação pausada");
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setBusy(null);
    }
  }

  async function remove(a: Automation) {
    setBusy(a.id);
    try {
      await api.deleteAutomation(a.id);
      setList((l) => l?.filter((x) => x.id !== a.id) ?? null);
      toast("Automação excluída");
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setBusy(null);
      setConfirmDel(null);
    }
  }

  const totals = (list ?? []).reduce(
    (t, a) => ({ active: t.active + (a.isActive ? 1 : 0), sent: t.sent + (a.stats?.dmsSent ?? 0), clicks: t.clicks + (a.stats?.linkClicks ?? 0) }),
    { active: 0, sent: 0, clicks: 0 },
  );

  return (
    <div className="animate-fade-in flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-heading-xl text-ink">
            Automações <span className="text-brand-gradient">no piloto automático</span>
          </h1>
          <p className="mt-1 text-body-sm text-mute">Comentou a palavra-chave, recebe a DM. Funciona 24h, mesmo com o app fechado.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load} icon={<ArrowClockwise size={14} />}>
            Atualizar
          </Button>
          <Button variant="shiny" onClick={() => setPicker(true)} icon={<Plus size={16} weight="bold" />} disabled={!account}>
            Nova automação
          </Button>
        </div>
      </header>

      {list && list.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Ativas agora", fmt(totals.active)],
            ["DMs enviadas", fmt(totals.sent)],
            ["Cliques nos links", fmt(totals.clicks)],
          ].map(([l, v]) => (
            <Card key={l} className="px-4 py-3">
              <div className="text-caption text-mute">{l}</div>
              <div className="font-mono text-heading-lg tabular-nums text-ink">{v}</div>
            </Card>
          ))}
        </div>
      )}

      {error ? (
        <Card className="flex flex-col items-start gap-3 p-5 text-body-sm text-danger-deep">
          {error}
          <Button size="sm" onClick={load}>
            Tentar de novo
          </Button>
        </Card>
      ) : !list ? (
        <Spinner label="Carregando automações…" />
      ) : list.length === 0 ? (
        <Empty icon={<Lightning size={22} weight="fill" />} title="Nenhuma automação ainda">
          Crie a primeira em 2 minutos: escolha um post, a palavra-chave e a mensagem.
          <div className="mt-4">
            <Button variant="shiny" onClick={() => setPicker(true)} icon={<Plus size={16} weight="bold" />} disabled={!account}>
              Criar minha primeira automação
            </Button>
          </div>
        </Empty>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((a) => (
            <AutomationCard
              key={a.id}
              a={a}
              busy={busy === a.id}
              onToggle={(v) => toggle(a, v)}
              onEdit={() => onOpenBuilder(automationToDraft(a), a.id)}
              onLogs={() => setLogsFor(a)}
              onDelete={() => setConfirmDel(a)}
            />
          ))}
        </div>
      )}

      <div className="flex items-start gap-2 text-caption text-mute">
        <ChatCircleText size={14} className="mt-0.5 shrink-0" />
        Uma automação responde só aos comentários feitos depois que ela foi ativada. Cada pessoa recebe no máximo uma resposta por comentário.
      </div>

      <TemplatePicker
        open={picker}
        onClose={() => setPicker(false)}
        onPick={(d) => {
          setPicker(false);
          onOpenBuilder(d, null);
        }}
      />
      {logsFor && <LogsModal automation={logsFor} onClose={() => setLogsFor(null)} />}
      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Excluir automação?">
        <p className="text-body-sm text-body">
          “{confirmDel?.name}” vai parar de responder e o relatório dela será apagado. Se quiser só interromper, use o botão de pausar.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => setConfirmDel(null)}>Cancelar</Button>
          <Button variant="danger" loading={busy === confirmDel?.id} onClick={() => confirmDel && remove(confirmDel)} icon={<Trash size={14} />}>
            Excluir
          </Button>
        </div>
      </Modal>
    </div>
  );
}
