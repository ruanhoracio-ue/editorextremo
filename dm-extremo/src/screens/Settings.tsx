import { ArrowSquareOut, ArrowCounterClockwise, SignOut } from "@phosphor-icons/react";
import { Button, Card } from "../components/ui";
import { resetDemo } from "../lib/demo";
import { readStored, useSession } from "../lib/session";

export function Settings() {
  const { api, profile, logout, toast } = useSession();
  const key = readStored().apiKey;
  const masked = key ? `${key.slice(0, 6)}…${key.slice(-4)}` : "";

  return (
    <div className="animate-fade-in flex max-w-2xl flex-col gap-6">
      <h1 className="text-heading-xl text-ink">Ajustes</h1>

      <Card className="flex flex-col gap-4 p-5">
        <h2 className="text-heading-sm text-ink">Conexão com o Zernio</h2>
        {api.demo ? (
          <p className="text-body-sm text-mute">Você está no modo demonstração. Nada é enviado para o Instagram.</p>
        ) : (
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-body-sm">
            <dt className="text-mute">Chave</dt>
            <dd className="font-mono text-ink">{masked}</dd>
            <dt className="text-mute">Perfil</dt>
            <dd className="text-ink">{profile.name}</dd>
          </dl>
        )}
        <p className="text-caption text-mute">
          A chave fica guardada só neste navegador. Em outro computador ou navegador, você cola de novo. Se alguém tiver acesso a ela, apague-a no painel do Zernio e crie outra.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="danger" size="sm" onClick={logout} icon={<SignOut size={14} />}>
            {api.demo ? "Sair da demonstração" : "Desconectar esta chave"}
          </Button>
          {api.demo && (
            <Button
              size="sm"
              onClick={() => {
                resetDemo();
                toast("Dados de exemplo restaurados");
              }}
              icon={<ArrowCounterClockwise size={14} />}
            >
              Restaurar dados de exemplo
            </Button>
          )}
          {!api.demo && (
            <a
              href="https://zernio.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline-strong px-3.5 text-[13px] font-medium text-ink hover:border-emerald-500"
            >
              Painel do Zernio <ArrowSquareOut size={13} />
            </a>
          )}
        </div>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-heading-sm text-ink">Quanto custa</h2>
        <p className="text-body-sm text-body">O app é seu e não tem mensalidade. O Zernio cobra pelo uso, com uma faixa grátis por mês:</p>
        <ul className="list-inside list-disc text-body-sm text-body">
          <li>2 contas conectadas grátis.</li>
          <li>2.000 execuções de automação grátis por mês. Depois, US$ 2 a cada 1.000.</li>
          <li>10.000 mensagens enviadas grátis por mês.</li>
        </ul>
        <p className="text-caption text-mute">Valores da documentação do Zernio em dezembro de 2026. Confira os atuais em zernio.com/pricing.</p>
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <h2 className="text-heading-sm text-ink">Boas práticas para não ser bloqueado</h2>
        <ul className="list-inside list-disc text-body-sm text-body">
          <li>Use versões alternativas na resposta pública: muitas respostas idênticas parecem spam.</li>
          <li>Não prometa no post algo que a DM não entrega: a pessoa denuncia.</li>
          <li>O Instagram só permite uma resposta privada por comentário, e até 7 dias depois dele.</li>
        </ul>
      </Card>
    </div>
  );
}
