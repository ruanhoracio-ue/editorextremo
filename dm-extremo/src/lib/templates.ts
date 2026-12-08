import { emptyDraft, type Draft } from "./draft";

export type Template = {
  id: string;
  title: string;
  description: string;
  example: string;
  draft: Partial<Draft>;
};

// Modelos prontos estilo ManyChat. O aluno escolhe um e só ajusta texto e link.
export const TEMPLATES: Template[] = [
  {
    id: "isca",
    title: "Isca digital",
    description: "Comentou a palavra, recebe o material grátis (PDF, aula, planilha) no direct.",
    example: "Comenta EU QUERO que eu te mando",
    draft: {
      name: "Isca digital",
      keywords: ["EU QUERO"],
      matchMode: "contains",
      dmMessage: "Oi {{first_name}}! 🎁 Aqui está o material que eu prometi. É só tocar no botão abaixo:",
      buttons: [{ title: "Acessar agora", url: "https://" }],
      commentReply: "Te mandei no direct, {{first_name}}! 📩",
      replyVariations: ["Corre no direct que já chegou! 🚀", "Enviado! Confere sua DM 😉"],
    },
  },
  {
    id: "link",
    title: "Link de venda",
    description: "Quem comenta LINK recebe a página de compra, sem precisar de link na bio.",
    example: "Comenta LINK para garantir sua vaga",
    draft: {
      name: "Link de venda",
      keywords: ["LINK", "QUERO"],
      matchMode: "word",
      typoTolerance: true,
      dmMessage: "{{first_name}}, aqui está o link com a condição especial 👇 As vagas são limitadas!",
      buttons: [{ title: "Garantir minha vaga", url: "https://" }],
      commentReply: "Link enviado no seu direct, {{first_name}}! 🔥",
    },
  },
  {
    id: "seguidores",
    title: "Só para seguidores",
    description: "Libera o conteúdo apenas para quem segue o perfil. Ótimo para ganhar seguidores.",
    example: "Me segue e comenta QUERO",
    draft: {
      name: "Exclusivo para seguidores",
      keywords: ["QUERO"],
      dmMessage: "Prontinho, {{first_name}}! Como você me segue, aqui está o conteúdo exclusivo 👇",
      buttons: [{ title: "Ver conteúdo", url: "https://" }],
      commentReply: "Olha seu direct, {{first_name}}! 👀",
      gate: "followers",
      gateMessage: "Esse conteúdo é só para quem me segue 💚 Já me segue? Toque no botão para liberar!",
      gateButton: "Já sigo!",
      notFollowingMessage: "Ainda não encontrei seu follow 😅 Segue o perfil e toque no botão de novo.",
    },
  },
  {
    id: "story",
    title: "Resposta ao story",
    description: "Quem responde seu story com a palavra-chave recebe a DM automática.",
    example: "Responde AULA neste story",
    draft: {
      name: "Story: palavra-chave",
      trigger: "story_reply",
      scope: "any",
      keywords: ["AULA"],
      matchMode: "word",
      dmMessage: "Fechado, {{first_name}}! Aqui está o link que eu falei no story 👇",
      buttons: [{ title: "Abrir link", url: "https://" }],
      replyEnabled: false,
    },
  },
  {
    id: "mencao",
    title: "Agradecer menção",
    description: "Quando alguém te marca no story, recebe um agradecimento automático (e um presente).",
    example: "Me marcou no story → DM de obrigado",
    draft: {
      name: "Obrigado pela menção",
      trigger: "story_mention",
      scope: "any",
      keywords: [],
      dmMessage: "Muito obrigado por me marcar, {{first_name}}! 💚 Como agradecimento, toma esse presente:",
      buttons: [{ title: "Pegar presente", url: "https://" }],
      replyEnabled: false,
    },
  },
];

export function draftFromTemplate(t: Template | null): Draft {
  const base = emptyDraft();
  if (!t) return base;
  return { ...base, ...structuredClone(t.draft) } as Draft;
}
