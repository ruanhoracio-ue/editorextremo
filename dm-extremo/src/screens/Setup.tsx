import { ArrowRight, Eye, EyeSlash, Key, Lightning, PlayCircle, ShieldCheck } from "@phosphor-icons/react";
import { useState } from "react";
import { Logo } from "../components/Logo";
import { Button, Card, Field, Input } from "../components/ui";
import { ZernioApi } from "../lib/zernio";

export function Setup({ onKey, onDemo, initialError }: { onKey: (key: string) => void; onDemo: () => void; initialError?: string | null }) {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const k = key.trim();
    if (!k) return setError("Cole a sua chave do Zernio.");
    setLoading(true);
    setError(null);
    try {
      await new ZernioApi(k).listProfiles(); // confere se a chave funciona
      onKey(k);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="animate-fade-in">
        <Logo />
        <h1 className="mt-10 text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[48px]">
          Comentou, <span className="text-brand-gradient">recebeu no direct.</span>
        </h1>
        <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-mute">
          Automações estilo ManyChat no seu Instagram: a pessoa comenta a palavra-chave e recebe sua mensagem, com link, na hora. Funciona 24h por dia.
        </p>
        <ul className="mt-8 flex flex-col gap-3 text-body-md text-body">
          {[
            [<Lightning size={18} weight="fill" />, "Comentário, resposta ao story, menção e live"],
            [<ShieldCheck size={18} weight="fill" />, "Libera o conteúdo só para quem te segue"],
            [<Key size={18} weight="fill" />, "Sua chave fica só neste navegador"],
          ].map(([icon, text], i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-soft text-emerald-deep">{icon}</span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <Card className="animate-fade-in p-6 sm:p-8">
        <h2 className="text-heading-lg text-ink">Conecte sua conta do Zernio</h2>
        <p className="mt-1 text-body-sm text-mute">O Zernio é o serviço que envia as DMs. Leva 3 minutos:</p>
        <ol className="mt-5 flex flex-col gap-3 text-body-sm text-body">
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-inverse font-mono text-[12px] text-on-inverse">1</span>
            <span>
              Crie sua conta grátis em{" "}
              <a href="https://zernio.com" target="_blank" rel="noreferrer" className="font-medium text-emerald-deep underline underline-offset-2">
                zernio.com
              </a>
              .
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-inverse font-mono text-[12px] text-on-inverse">2</span>
            <span>
              Abra a página{" "}
              <a href="https://zernio.com/dashboard/api-keys" target="_blank" rel="noreferrer" className="font-medium text-emerald-deep underline underline-offset-2">
                API keys
              </a>{" "}
              do Zernio e clique em <b>Create API key</b>. Copie na hora: ela só aparece uma vez.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-inverse font-mono text-[12px] text-on-inverse">3</span>
            <span>Copie a chave e cole aqui embaixo.</span>
          </li>
        </ol>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          <Field label="Chave da API do Zernio" htmlFor="key">
            <div className="relative">
              <Input
                id="key"
                type={show ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="sk_…"
                className="pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShow((x) => !x)}
                aria-label={show ? "Esconder chave" : "Mostrar chave"}
                className="absolute right-1 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded text-mute hover:text-ink"
              >
                {show ? <EyeSlash size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>
          {error && (
            <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-body-sm text-danger-deep">
              {error}
            </p>
          )}
          <Button type="submit" variant="shiny" loading={loading} className="w-full" icon={<ArrowRight size={16} />}>
            Conectar
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-caption text-faint">
          <span className="h-px flex-1 bg-hairline" /> ou <span className="h-px flex-1 bg-hairline" />
        </div>
        <Button className="w-full" onClick={onDemo} icon={<PlayCircle size={16} />}>
          Explorar no modo demonstração
        </Button>
        <p className="mt-3 text-center text-caption text-mute">Dados de exemplo, nada é enviado para o Instagram.</p>
      </Card>
    </div>
  );
}
