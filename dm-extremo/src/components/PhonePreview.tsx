import { ArrowSquareOut, Heart, Image as ImageIcon, PaperPlaneTilt } from "@phosphor-icons/react";
import { GATE_DEFAULTS, type Draft } from "../lib/draft";
import { Avatar, cx } from "./ui";

// Prévia de como a pessoa que comentou vai ver a conversa no Instagram.
const SAMPLE = { first: "Maria", name: "Maria Souza", username: "mariasouza" };

export function personalize(text: string) {
  return text
    .replace(/\{\{\s*first_name\s*\}\}/g, SAMPLE.first)
    .replace(/\{\{\s*name\s*\}\}/g, SAMPLE.name)
    .replace(/\{\{\s*username\s*\}\}/g, SAMPLE.username);
}

function Bubble({ side, children }: { side: "them" | "me"; children: React.ReactNode }) {
  return (
    <div className={cx("flex", side === "me" ? "justify-end" : "justify-start")}>
      <div
        className={cx(
          "max-w-[82%] whitespace-pre-wrap break-words rounded-[18px] px-3 py-2 text-[13px] leading-snug",
          side === "me" ? "bg-[#3797f0] text-white" : "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100",
        )}
      >
        {children}
      </div>
    </div>
  );
}

function ButtonCard({ text, buttons }: { text: string; buttons: string[] }) {
  return (
    <div className="flex justify-start">
      <div className="w-[82%] overflow-hidden rounded-[18px] border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900">
        <div className="whitespace-pre-wrap break-words px-3 py-2.5 text-[13px] leading-snug text-neutral-900 dark:text-neutral-100">{text}</div>
        {buttons.map((b, i) => (
          <div key={i} className="flex items-center justify-center gap-1 border-t border-neutral-200 py-2 text-[13px] font-semibold text-[#3797f0] dark:border-neutral-700">
            {b}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhonePreview({ draft, username }: { draft: Draft; username: string }) {
  const keyword = draft.keywords[0] || "EU QUERO";
  const dm = personalize(draft.dmMessage || "Sua mensagem aparece aqui…");
  const buttons = draft.buttons.filter((b) => b.title.trim()).map((b) => b.title);
  const gate = draft.gate !== "none";
  const gateText = personalize(draft.gateMessage || (draft.gate === "followers" ? GATE_DEFAULTS.followers.message : GATE_DEFAULTS.tap.message));
  const gateBtn = draft.gateButton || (draft.gate === "followers" ? GATE_DEFAULTS.followers.button : GATE_DEFAULTS.tap.button);
  const showReply = (draft.trigger === "comment" || draft.trigger === "live_comment") && draft.replyEnabled && draft.commentReply.trim();

  let context: React.ReactNode;
  if (draft.trigger === "story_reply") {
    context = (
      <>
        <div className="text-center text-[11px] text-neutral-500">Respondeu ao seu story</div>
        <Bubble side="me">{keyword}</Bubble>
      </>
    );
  } else if (draft.trigger === "story_mention") {
    context = (
      <>
        <div className="text-center text-[11px] text-neutral-500">Mencionou você no story dela</div>
        <div className="flex justify-end">
          <div className="h-24 w-16 rounded-xl bg-gradient-to-br from-fuchsia-500 via-orange-400 to-amber-300" />
        </div>
      </>
    );
  } else {
    context = (
      <div className="mx-auto max-w-[90%] rounded-xl border border-neutral-200 px-3 py-2 text-center text-[11px] text-neutral-500 dark:border-neutral-700">
        Respondendo ao comentário de <b className="font-semibold text-neutral-700 dark:text-neutral-300">@{SAMPLE.username}</b>
        <br />“{keyword}”{draft.trigger === "live_comment" ? " na sua live" : ""}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Celular */}
      <div className="w-[290px] rounded-[40px] border border-hairline-strong bg-neutral-900 p-2 shadow-xl dark:bg-neutral-800">
        <div className="overflow-hidden rounded-[32px] bg-white dark:bg-black">
          <div className="flex items-center gap-2 border-b border-neutral-200 px-4 pb-2.5 pt-4 dark:border-neutral-800">
            <Avatar name={username} size={26} />
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-neutral-900 dark:text-white">{username}</div>
              <div className="text-[10px] text-neutral-500">Instagram</div>
            </div>
          </div>
          <div className="flex h-[420px] flex-col gap-2 overflow-y-auto px-3 py-3" aria-label="Prévia da conversa">
            {context}
            {gate && (
              <>
                <ButtonCard text={gateText} buttons={draft.gate === "followers" ? [gateBtn, "Ver perfil"] : [gateBtn]} />
                <Bubble side="me">{gateBtn}</Bubble>
              </>
            )}
            {buttons.length ? <ButtonCard text={dm} buttons={buttons.map((b) => b)} /> : <Bubble side="them">{dm}</Bubble>}
            {draft.mediaUrl.trim() && (
              <div className="flex justify-start">
                <div className="grid h-28 w-40 place-items-center rounded-[18px] bg-neutral-100 text-neutral-400 dark:bg-neutral-800">
                  <ImageIcon size={28} />
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-neutral-200 px-3 py-2.5 dark:border-neutral-800">
            <div className="h-8 flex-1 rounded-full border border-neutral-200 px-3 text-[12px] leading-8 text-neutral-400 dark:border-neutral-700">Mensagem…</div>
            <PaperPlaneTilt size={18} className="text-neutral-400" />
          </div>
        </div>
      </div>

      {/* Resposta pública no comentário */}
      {showReply && (
        <div className="w-[290px] rounded-xl border border-hairline bg-surface p-3">
          <div className="mb-2 text-eyebrow uppercase text-mute">Resposta pública no post</div>
          <div className="flex gap-2">
            <Avatar name={SAMPLE.name} size={24} />
            <div className="min-w-0 flex-1 text-[12.5px] text-ink">
              <b>{SAMPLE.username}</b> {keyword}
              <div className="mt-2 flex gap-2">
                <Avatar name={username} size={20} />
                <div className="min-w-0 flex-1">
                  <b>{username}</b> {personalize(draft.commentReply)}
                </div>
                <Heart size={12} className="mt-0.5 text-faint" />
              </div>
            </div>
          </div>
        </div>
      )}
      {buttons.length > 0 && (
        <p className="flex w-[290px] items-center gap-1.5 text-caption text-mute">
          <ArrowSquareOut size={13} /> Os botões abrem o link que você definiu.
        </p>
      )}
    </div>
  );
}
