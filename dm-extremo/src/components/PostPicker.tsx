import { ArrowClockwise, ChatCircle, CheckCircle, FilmStrip, Images } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "../lib/session";
import type { ExternalPost } from "../lib/types";
import { Button, cx, Spinner } from "./ui";

export function postThumb(p: ExternalPost) {
  return p.thumbnailUrl || p.mediaItems?.[0]?.thumbnailUrl || p.mediaItems?.[0]?.url || "";
}

export function postLabel(p: ExternalPost) {
  const text = (p.content || "").replace(/\s+/g, " ").trim();
  return text ? (text.length > 60 ? text.slice(0, 57) + "…" : text) : "Post sem legenda";
}

export function PostPicker({
  accountId,
  value,
  onPick,
}: {
  accountId: string;
  value: string | null;
  onPick: (p: ExternalPost) => void;
}) {
  const { api } = useSession();
  const [posts, setPosts] = useState<ExternalPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setPosts(null);
    setError(null);
    api
      .listPosts(accountId)
      .then(setPosts)
      .catch((e) => setError(e.message));
  }, [api, accountId]);

  useEffect(load, [load]);

  if (error)
    return (
      <div className="flex flex-col items-start gap-2 rounded-lg border border-hairline bg-elevated p-4 text-body-sm text-mute">
        Não consegui carregar seus posts: {error}
        <Button size="sm" onClick={load} icon={<ArrowClockwise size={14} />}>
          Tentar de novo
        </Button>
      </div>
    );
  if (!posts) return <Spinner label="Buscando seus posts…" />;
  if (!posts.length)
    return (
      <div className="rounded-lg border border-hairline bg-elevated p-4 text-body-sm text-mute">
        Nenhum post encontrado ainda. Posts recém-publicados podem levar alguns minutos para aparecer. Você também pode marcar “Qualquer post”.
      </div>
    );

  return (
    <div className="grid max-h-[340px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4" role="listbox" aria-label="Escolha o post">
      {posts.map((p) => {
        const selected = p.platformPostId === value;
        const thumb = postThumb(p);
        const isReel = p.mediaProductType === "REELS" || p.mediaType === "VIDEO";
        const isCarousel = p.mediaType === "CAROUSEL_ALBUM";
        return (
          <button
            key={p.platformPostId}
            type="button"
            role="option"
            aria-selected={selected}
            title={postLabel(p)}
            onClick={() => onPick(p)}
            className={cx(
              "group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-lg border-2 bg-elevated text-left transition",
              selected ? "border-emerald-500" : "border-transparent hover:border-hairline-strong",
            )}
          >
            {thumb ? (
              <img src={thumb} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center p-2 text-center text-caption text-mute">{postLabel(p)}</div>
            )}
            <span className="absolute right-1.5 top-1.5 text-white drop-shadow">
              {isReel ? <FilmStrip size={16} weight="fill" /> : isCarousel ? <Images size={16} weight="fill" /> : null}
            </span>
            <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-5 text-[11px] font-medium text-white">
              <ChatCircle size={12} weight="fill" /> {p.analytics?.comments ?? 0}
            </span>
            {selected && (
              <span className="absolute left-1.5 top-1.5 rounded-full bg-white text-emerald-500">
                <CheckCircle size={20} weight="fill" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
