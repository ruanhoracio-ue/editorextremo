import { Cursor } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Avatar, Badge, Modal, Segmented, Spinner } from "../components/ui";
import { useSession } from "../lib/session";
import type { Automation, LogsPage, LogStatus } from "../lib/types";

const STATUS: Record<LogStatus, { label: string; tone: "emerald" | "danger" | "neutral" | "warning" | "info" }> = {
  sent: { label: "Enviada", tone: "emerald" },
  failed: { label: "Falhou", tone: "danger" },
  skipped: { label: "Ignorada", tone: "neutral" },
  gated: { label: "No portão", tone: "warning" },
  pending: { label: "Na fila", tone: "info" },
};

function when(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function LogsModal({ automation, onClose }: { automation: Automation; onClose: () => void }) {
  const { api } = useSession();
  const [filter, setFilter] = useState<"all" | LogStatus>("all");
  const [page, setPage] = useState<LogsPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(null);
    setError(null);
    api
      .listLogs(automation.id, { status: filter === "all" ? undefined : filter })
      .then(setPage)
      .catch((e) => setError(e.message));
  }, [api, automation.id, filter]);

  return (
    <Modal open onClose={onClose} title={`Relatório · ${automation.name}`} wide>
      <div className="mb-4">
        <Segmented
          label="Filtrar"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Todos" },
            { value: "sent", label: "Enviadas" },
            { value: "failed", label: "Falharam" },
            { value: "gated", label: "No portão" },
            { value: "skipped", label: "Ignoradas" },
          ]}
        />
      </div>
      {error ? (
        <p className="text-body-sm text-danger-deep">{error}</p>
      ) : !page ? (
        <Spinner />
      ) : page.logs.length === 0 ? (
        <p className="py-8 text-center text-body-sm text-mute">Ninguém por aqui ainda. Os disparos aparecem assim que alguém comentar a palavra-chave.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {page.logs.map((l) => (
            <li key={l.id} className="flex items-start gap-3 py-3">
              <Avatar name={l.commenterName || l.commenterUsername || "?"} size={32} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-label text-ink">{l.commenterName || l.commenterUsername || "Pessoa"}</span>
                  {l.commenterUsername && <span className="text-caption text-mute">@{l.commenterUsername}</span>}
                  <Badge tone={STATUS[l.status]?.tone ?? "neutral"}>{STATUS[l.status]?.label ?? l.status}</Badge>
                  {!!l.clickCount && (
                    <Badge tone="info">
                      <Cursor size={11} /> clicou {l.clickCount > 1 ? `${l.clickCount}×` : ""}
                    </Badge>
                  )}
                </div>
                {l.commentText && <p className="mt-1 truncate text-body-sm text-body">“{l.commentText}”</p>}
                {l.error && <p className="mt-1 text-caption text-danger-deep">{l.error}</p>}
              </div>
              <time className="shrink-0 text-caption text-faint">{when(l.createdAt)}</time>
            </li>
          ))}
        </ul>
      )}
      {page?.misses && page.misses.total > 0 && filter === "all" && (
        <div className="mt-4 rounded-lg bg-elevated p-3 text-caption text-mute">
          <b className="text-ink">{page.misses.total}</b> comentários recentes não tinham a palavra-chave
          {page.misses.samples.length > 0 && <> (ex.: {page.misses.samples.slice(0, 3).map((s) => `“${s.commentText}”`).join(", ")})</>}. Se for muita gente, talvez valha
          aceitar mais variações da palavra.
        </div>
      )}
    </Modal>
  );
}
