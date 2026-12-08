import {
  ArrowLeft,
  At,
  ChatCircleText,
  SealCheck,
  Lightning,
  LinkSimple,
  Plus,
  Sparkle,
  Trash,
  UserCirclePlus,
  VideoCamera,
  Warning,
} from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { PhonePreview } from "../components/PhonePreview";
import { PostPicker, postLabel, postThumb } from "../components/PostPicker";
import { Badge, Button, Card, ChipsInput, cx, Field, Input, Segmented, Textarea, Toggle, ToggleRow, Select } from "../components/ui";
import { draftToInput, LIMITS, validateDraft, type Draft } from "../lib/draft";
import { useSession } from "../lib/session";
import type { Trigger } from "../lib/types";

const TRIGGERS: { value: Trigger; title: string; text: string; icon: ReactNode }[] = [
  { value: "comment", title: "Comentário no post", text: "Comentou a palavra num post ou reel", icon: <ChatCircleText size={20} /> },
  { value: "story_reply", title: "Resposta ao story", text: "Respondeu seu story com a palavra", icon: <Sparkle size={20} /> },
  { value: "story_mention", title: "Menção no story", text: "Marcou você no story dele", icon: <At size={20} /> },
  { value: "live_comment", title: "Comentário na live", text: "Comentou a palavra durante a live", icon: <VideoCamera size={20} /> },
];

function Section({ step, title, description, children }: { step: number; title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-inverse font-mono text-[12px] font-semibold text-on-inverse">{step}</span>
        <div>
          <h2 className="text-heading-sm text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-body-sm text-mute">{description}</p>}
        </div>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </Card>
  );
}

/** Lista editável de textos alternativos (a API sorteia um a cada envio). */
function Variations({ values, onChange, label }: { values: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      {values.map((v, i) => (
        <div key={i} className="flex gap-2">
          <Input value={v} aria-label={`${label} ${i + 2}`} onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))} placeholder="Outra versão do texto" />
          <Button type="button" variant="ghost" size="sm" aria-label="Remover versão" onClick={() => onChange(values.filter((_, j) => j !== i))} icon={<Trash size={14} />} />
        </div>
      ))}
      {values.length < LIMITS.variations && (
        <button type="button" onClick={() => onChange([...values, ""])} className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-[13px] font-medium text-emerald-deep hover:underline">
          <Plus size={13} weight="bold" /> Adicionar versão alternativa
        </button>
      )}
    </div>
  );
}

function InsertName({ onInsert }: { onInsert: (token: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {[
        ["{{first_name}}", "Primeiro nome"],
        ["{{username}}", "@ usuário"],
      ].map(([t, l]) => (
        <button key={t} type="button" onClick={() => onInsert(t)} className="cursor-pointer rounded-full border border-hairline-strong px-2.5 py-0.5 text-[12px] text-mute hover:border-emerald-500 hover:text-ink">
          + {l}
        </button>
      ))}
    </div>
  );
}

export function Builder({
  initial,
  editingId,
  onClose,
}: {
  initial: Draft;
  editingId: string | null;
  onClose: (saved: boolean) => void;
}) {
  const { api, profile, account, toast } = useSession();
  const [d, setD] = useState<Draft>(initial);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const username = account?.username || "seu.perfil";
  const hasReplyDoor = d.trigger === "comment" || d.trigger === "live_comment";
  const dmMax = d.buttons.length ? LIMITS.dmWithButtons : LIMITS.dm;
  let stepNo = 0;
  const step = () => ++stepNo; // numera as seções na ordem em que aparecem

  async function save() {
    const errs = validateDraft(d);
    setErrors(errs);
    if (errs.length || !account) return;
    setSaving(true);
    try {
      const input = draftToInput(d);
      if (editingId) await api.updateAutomation(editingId, input);
      else await api.createAutomation(profile._id, account._id, input);
      toast(editingId ? "Automação atualizada" : d.isActive ? "Automação criada e ativa 🚀" : "Automação salva (pausada)");
      onClose(true);
    } catch (e: any) {
      setErrors([e.message]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Barra superior */}
      <div className="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b border-hairline bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <Button variant="ghost" size="sm" onClick={() => onClose(false)} icon={<ArrowLeft size={16} />}>
          Voltar
        </Button>
        <input
          value={d.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Nome da automação"
          aria-label="Nome da automação"
          className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-heading-md text-ink placeholder:text-faint focus:bg-surface focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        <label className="flex items-center gap-2 text-label text-mute">
          <Toggle checked={d.isActive} onChange={(v) => set("isActive", v)} label="Ativa" />
          {d.isActive ? "Ativa" : "Pausada"}
        </label>
        <Button variant="shiny" onClick={save} loading={saving} icon={<Lightning size={16} weight="fill" />}>
          {editingId ? "Salvar alterações" : "Salvar automação"}
        </Button>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="mb-6 flex gap-3 rounded-lg border border-danger-deep/30 bg-danger-soft px-4 py-3 text-body-sm text-danger-deep">
          <Warning size={18} className="mt-0.5 shrink-0" />
          <ul className="list-inside list-disc">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          {/* 1. Gatilho */}
          <Section step={step()} title="Quando disparar" description="O que a pessoa precisa fazer para receber sua DM.">
            <div className="grid gap-2 sm:grid-cols-2">
              {TRIGGERS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={d.trigger === t.value}
                  onClick={() => setD((x) => ({ ...x, trigger: t.value, scope: t.value === "comment" ? x.scope : "any" }))}
                  className={cx(
                    "flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                    d.trigger === t.value ? "border-emerald-500 bg-emerald-soft/50" : "border-hairline hover:border-hairline-strong",
                  )}
                >
                  <span className={cx("mt-0.5", d.trigger === t.value ? "text-emerald-deep" : "text-mute")}>{t.icon}</span>
                  <span>
                    <span className="block text-label text-ink">{t.title}</span>
                    <span className="mt-1 block text-caption text-mute">{t.text}</span>
                  </span>
                </button>
              ))}
            </div>

            {d.trigger === "comment" && account && (
              <div className="flex flex-col gap-3">
                <Segmented
                  label="Em qual post"
                  value={d.scope}
                  onChange={(v) => set("scope", v)}
                  options={[
                    { value: "post", label: "Um post específico" },
                    { value: "any", label: "Qualquer post" },
                  ]}
                />
                {d.scope === "post" ? (
                  <>
                    {d.platformPostId && d.postTitle && (
                      <div className="flex items-center gap-3 rounded-lg border border-hairline bg-elevated p-2 text-body-sm text-ink">
                        {d.postThumb && <img src={d.postThumb} alt="" referrerPolicy="no-referrer" className="h-12 w-10 rounded object-cover" />}
                        <span className="min-w-0 flex-1 truncate">{d.postTitle}</span>
                        <Badge tone="emerald">Selecionado</Badge>
                      </div>
                    )}
                    <PostPicker
                      accountId={account._id}
                      value={d.platformPostId}
                      onPick={(p) => setD((x) => ({ ...x, platformPostId: p.platformPostId, postTitle: postLabel(p), postThumb: postThumb(p) }))}
                    />
                  </>
                ) : (
                  <p className="text-caption text-mute">Vale para todos os posts e reels, inclusive os que você publicar depois. Um post com automação própria tem prioridade.</p>
                )}
              </div>
            )}
            {d.trigger === "story_mention" && <p className="text-caption text-mute">Menção não tem texto, então não usa palavra-chave: toda menção recebe a DM.</p>}
          </Section>

          {/* 2. Palavras-chave */}
          {d.trigger !== "story_mention" && (
            <Section step={step()} title="Palavras-chave" description="Separe com Enter ou vírgula. Sem palavra-chave, qualquer comentário dispara.">
              <Field label="Palavras que disparam" htmlFor="kw">
                <ChipsInput id="kw" values={d.keywords} onChange={(v) => set("keywords", v)} placeholder="Ex.: EU QUERO, LINK, GUIA" upper />
              </Field>
              <div className="flex flex-col gap-2">
                <span className="text-label text-ink">Como comparar</span>
                <Segmented
                  label="Como comparar"
                  value={d.matchMode}
                  onChange={(v) => set("matchMode", v)}
                  options={[
                    { value: "contains", label: "Contém a palavra" },
                    { value: "word", label: "Palavra inteira" },
                    { value: "exact", label: "Comentário idêntico" },
                  ]}
                />
                <p className="text-caption text-mute">
                  {d.matchMode === "contains" && "Dispara se o comentário contém a palavra em qualquer lugar (maiúsculas não importam)."}
                  {d.matchMode === "word" && "Dispara só com a palavra sozinha: “link” dispara, “linkedin” não."}
                  {d.matchMode === "exact" && "Dispara só se o comentário for exatamente a palavra-chave."}
                </p>
              </div>
              {d.matchMode === "word" && (
                <ToggleRow
                  title="Aceitar erros de digitação"
                  description="“roteirro” também dispara “ROTEIRO”. Vale para palavras com 4 letras ou mais."
                  checked={d.typoTolerance}
                  onChange={(v) => set("typoTolerance", v)}
                />
              )}
              <Field label="Nunca disparar com" hint="Comentários com estas palavras são ignorados (ex.: “golpe”, “spam”)." htmlFor="ex">
                <ChipsInput id="ex" values={d.excludeKeywords} onChange={(v) => set("excludeKeywords", v)} placeholder="Opcional" />
              </Field>
            </Section>
          )}

          {/* 3. Mensagem */}
          <Section step={step()} title="Mensagem no direct" description="O que a pessoa recebe. Use o nome dela para ficar pessoal.">
            <Field label="Texto da DM" counter={{ value: d.dmMessage.length, max: dmMax }} htmlFor="dm">
              <Textarea id="dm" value={d.dmMessage} onChange={(e) => set("dmMessage", e.target.value)} placeholder="Oi {{first_name}}! Aqui está o que você pediu 👇" />
              <InsertName onInsert={(t) => set("dmMessage", (d.dmMessage + " " + t).trim())} />
            </Field>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-label text-ink">Botões com link</span>
                <span className="text-caption text-mute">
                  {d.buttons.length}/{LIMITS.buttons}
                </span>
              </div>
              {d.buttons.map((b, i) => (
                <div key={i} className="grid gap-2 rounded-lg border border-hairline p-3 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                  <Input
                    aria-label={`Texto do botão ${i + 1}`}
                    value={b.title}
                    maxLength={LIMITS.buttonTitle}
                    placeholder="Texto do botão"
                    onChange={(e) => set("buttons", d.buttons.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  />
                  <Input
                    aria-label={`Link do botão ${i + 1}`}
                    value={b.url}
                    type="url"
                    placeholder="https://seusite.com/pagina"
                    onChange={(e) => set("buttons", d.buttons.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                  />
                  <Button type="button" variant="ghost" size="sm" aria-label={`Remover botão ${i + 1}`} onClick={() => set("buttons", d.buttons.filter((_, j) => j !== i))} icon={<Trash size={14} />} />
                </div>
              ))}
              {d.buttons.length < LIMITS.buttons && (
                <Button type="button" size="sm" className="w-fit" onClick={() => set("buttons", [...d.buttons, { title: "", url: "https://" }])} icon={<LinkSimple size={14} />}>
                  Adicionar botão
                </Button>
              )}
              <p className="text-caption text-mute">Botões aparecem mesmo na caixa de “solicitações de mensagem”. Até 20 caracteres no texto.</p>
            </div>

            <Field label="Versões alternativas da mensagem" hint="Opcional. O app sorteia uma versão a cada envio, para as DMs não ficarem todas iguais.">
              <Variations values={d.dmVariations} onChange={(v) => set("dmVariations", v)} label="Versão da mensagem" />
            </Field>
          </Section>

          {/* 4. Resposta pública */}
          {hasReplyDoor && (
            <Section step={step()} title="Resposta no comentário" description="Responder em público mostra para todo mundo que funciona, e gera mais comentários.">
              <ToggleRow title="Responder o comentário em público" checked={d.replyEnabled} onChange={(v) => set("replyEnabled", v)}>
                <Field label="Texto da resposta" htmlFor="reply">
                  <Input id="reply" value={d.commentReply} onChange={(e) => set("commentReply", e.target.value)} placeholder="Te mandei no direct, {{first_name}}! 📩" />
                </Field>
                <Field label="Versões alternativas" hint="Recomendado: o Instagram desconfia de muitas respostas idênticas.">
                  <Variations values={d.replyVariations} onChange={(v) => set("replyVariations", v)} label="Versão da resposta" />
                </Field>
                <label className="flex items-center gap-2 text-body-sm text-mute">
                  <input type="checkbox" checked={d.replyAlways} onChange={(e) => set("replyAlways", e.target.checked)} className="accent-emerald-500" />
                  Responder mesmo quando a DM não for enviada
                </label>
              </ToggleRow>
            </Section>
          )}

          {/* 5. Portão */}
          <Section step={step()} title="Quem recebe" description="Use o “portão” para pedir follow ou um toque antes de entregar o conteúdo.">
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ["none", "Todo mundo", "Envia direto para quem comentou.", <ChatCircleText size={18} />],
                  ["followers", "Só seguidores", "Pede para seguir e confere antes de liberar.", <UserCirclePlus size={18} />],
                  ["tap", "Toque para liberar", "Manda um botão primeiro; a DM vem no toque.", <SealCheck size={18} />],
                ] as const
              ).map(([v, t, s, icon]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={d.gate === v}
                  onClick={() => set("gate", v)}
                  className={cx(
                    "flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-left transition-colors",
                    d.gate === v ? "border-emerald-500 bg-emerald-soft/50" : "border-hairline hover:border-hairline-strong",
                  )}
                >
                  <span className={cx("flex items-center gap-2 text-label", d.gate === v ? "text-emerald-deep" : "text-ink")}>
                    {icon} {t}
                  </span>
                  <span className="text-caption text-mute">{s}</span>
                </button>
              ))}
            </div>
            {d.gate !== "none" && (
              <div className="flex flex-col gap-4 rounded-lg bg-elevated p-4">
                <Field label="Mensagem do portão" counter={{ value: d.gateMessage.length, max: LIMITS.gateMessage }} hint="Deixe vazio para usar o texto padrão (aparece na prévia)." htmlFor="gm">
                  <Textarea id="gm" value={d.gateMessage} onChange={(e) => set("gateMessage", e.target.value)} className="min-h-[70px]" />
                </Field>
                <Field label="Texto do botão" counter={{ value: d.gateButton.length, max: LIMITS.buttonTitle }} htmlFor="gb">
                  <Input id="gb" value={d.gateButton} maxLength={LIMITS.buttonTitle} onChange={(e) => set("gateButton", e.target.value)} placeholder={d.gate === "followers" ? "Já sigo!" : "Quero receber"} />
                </Field>
                {d.gate === "followers" && (
                  <Field label="Se ainda não seguir" htmlFor="nf">
                    <Textarea id="nf" value={d.notFollowingMessage} onChange={(e) => set("notFollowingMessage", e.target.value)} className="min-h-[60px]" />
                  </Field>
                )}
                {d.gate === "followers" && (
                  <p className="text-caption text-mute">
                    O Instagram só informa se a pessoa te segue depois que ela interage na conversa, por isso ela recebe primeiro o botão “Já sigo”. Ao tocar, o app confere o follow e libera a DM.
                  </p>
                )}
              </div>
            )}
          </Section>

          {/* Avançado */}
          <Card className="p-5">
            <button type="button" onClick={() => setShowAdvanced((x) => !x)} aria-expanded={showAdvanced} className="flex w-full cursor-pointer items-center justify-between text-left">
              <span className="text-heading-sm text-ink">Configurações avançadas</span>
              <span className="text-caption text-mute">{showAdvanced ? "Esconder" : "Mostrar"}</span>
            </button>
            {showAdvanced && (
              <div className="mt-5 flex flex-col gap-5">
                <Field label="Se a mesma pessoa comentar de novo">
                  <Segmented
                    label="Repetição"
                    value={d.repeat}
                    onChange={(v) => set("repeat", v)}
                    options={[
                      { value: "once", label: "Enviar só uma vez" },
                      { value: "every_comment", label: "Enviar a cada comentário" },
                    ]}
                  />
                </Field>
                {d.repeat === "every_comment" && (
                  <Field label="Intervalo mínimo entre envios (horas)" htmlFor="cd">
                    <Input id="cd" type="number" min={1} max={8760} value={d.cooldownHours} onChange={(e) => set("cooldownHours", Number(e.target.value) || 1)} className="w-32" />
                  </Field>
                )}
                <Field label="Esperar antes de enviar a DM" hint="Uma pequena espera deixa a resposta mais natural. Máximo 24 h." htmlFor="dl">
                  <Select id="dl" value={d.dmDelayMinutes} onChange={(e) => set("dmDelayMinutes", Number(e.target.value))} className="w-48">
                    <option value={0}>Na hora</option>
                    <option value={1}>1 minuto</option>
                    <option value={5}>5 minutos</option>
                    <option value={15}>15 minutos</option>
                    <option value={60}>1 hora</option>
                  </Select>
                </Field>
                {hasReplyDoor && (
                  <ToggleRow title="Ocultar o comentário depois de enviar" description="Útil quando o comentário tem dados pessoais. Não recomendado para ganhar engajamento." checked={d.hideComment} onChange={(v) => set("hideComment", v)} />
                )}
                {d.trigger !== "story_reply" && d.trigger !== "story_mention" && (
                  <ToggleRow
                    title="Responder também quem mandar a palavra no direct"
                    description="Quem mandar a palavra-chave direto no seu direct também recebe a mesma DM."
                    checked={d.alsoMatchInDms}
                    onChange={(v) => set("alsoMatchInDms", v)}
                  />
                )}
                <Field label="Anexar mídia (opcional)" hint="Link público de imagem, vídeo, áudio ou PDF. Vai logo depois do texto. O Instagram pode segurar o anexo até a pessoa responder.">
                  <div className="flex flex-wrap gap-2">
                    <Select aria-label="Tipo de mídia" value={d.mediaType} onChange={(e) => set("mediaType", e.target.value as Draft["mediaType"])} className="w-32">
                      <option value="image">Imagem</option>
                      <option value="video">Vídeo</option>
                      <option value="audio">Áudio</option>
                      <option value="file">Arquivo</option>
                    </Select>
                    <Input aria-label="Link da mídia" value={d.mediaUrl} onChange={(e) => set("mediaUrl", e.target.value)} placeholder="https://…" className="min-w-0 flex-1" />
                  </div>
                </Field>
              </div>
            )}
          </Card>
        </div>

        {/* Prévia */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 text-center text-eyebrow uppercase text-mute">Prévia ao vivo</div>
          <PhonePreview draft={d} username={username} />
        </aside>
      </div>
    </div>
  );
}
