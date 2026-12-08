# DM Extremo — automações de Instagram estilo ManyChat

App web em que o aluno cola a chave da API do **Zernio**, conecta o Instagram e cria automações:
alguém comenta a palavra-chave → recebe a DM (com botões de link) e uma resposta pública no comentário.

Quem executa as automações é o Zernio, 24h por dia. O app é só o painel: **não tem servidor nem banco de dados**,
fala direto com a API do Zernio pelo navegador (a API libera CORS). Por isso funciona como remix do Lovable sem configurar nada.

## O que o app faz

- **Gatilhos:** comentário em um post específico ou em qualquer post, resposta ao story, menção no story e comentário na live.
- **Palavras-chave:** "contém", "palavra inteira" (com tolerância a erro de digitação) ou "comentário idêntico", mais palavras que bloqueiam o envio.
- **DM:** texto com `{{first_name}}`, até 3 botões de link, versões alternativas sorteadas e anexo de mídia.
- **Resposta pública** no comentário, com versões alternativas.
- **Portão:** "só seguidores" (pede follow e confere antes de liberar) ou "toque para liberar".
- **Avançado:** repetir a cada comentário com intervalo mínimo, atraso no envio, ocultar o comentário e responder também quem manda a palavra no direct.
- **Modelos prontos:** isca digital, link de venda, só para seguidores, resposta ao story e agradecer menção.
- **Prévia ao vivo** da conversa no celular e **relatório** de quem recebeu, quem clicou e o que falhou.
- **Modo demonstração** com dados de exemplo, para conhecer o app ou gravar aula sem conectar nada.
- Tema claro e escuro, no visual do Design System da Conversão Extrema.

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # gera dist/
```

## Colocar no Lovable e liberar o remix para os alunos

1. No Lovable, crie um projeto novo (qualquer prompt) e conecte ao GitHub (**GitHub → Connect**). O Lovable cria um repositório.
2. Substitua o conteúdo desse repositório pelo conteúdo desta pasta (`dm-extremo/`) e faça push. O Lovable sincroniza sozinho.
3. Confira no Lovable se a prévia abre e clique em **Publish**.
4. Nas configurações do projeto, deixe o projeto **remixável** e compartilhe o link com os alunos.

Cada aluno faz o remix, publica a própria cópia e segue o [GUIA-ALUNO.md](GUIA-ALUNO.md).
Cada um usa a própria conta do Zernio, então você não paga nada pelos alunos.

## Onde mexer

| Arquivo | O quê |
|---|---|
| `src/lib/zernio.ts` | Todas as chamadas à API do Zernio (um lugar só) |
| `src/lib/demo.ts` | Dados do modo demonstração |
| `src/lib/draft.ts` | Formulário ⇄ formato da API, validações e textos padrão do portão |
| `src/lib/templates.ts` | Modelos prontos |
| `src/screens/Builder.tsx` | Criador de automação |
| `src/components/PhonePreview.tsx` | Prévia da conversa |
| `src/components/Logo.tsx` | Nome do app (`APP_NAME`) |
| `src/index.css` | Tokens de cor e tipografia |

## Observações técnicas

- O app usa a **API v1** do Zernio (`/v1/comment-automations`), que tem o formato das automações de comentário documentado campo a campo.
  O Zernio dá suporte à v1 até 7 de março de 2027, e ela continua funcionando depois disso, só que sem suporte.
  Para migrar para a v2, só `src/lib/zernio.ts` muda.
- A chave fica no `localStorage` do navegador de quem colou. Ela não entra no código nem no repositório.
- O login do Instagram volta para a própria página do app (`?connected=instagram&username=…`).
  Dentro da prévia do Lovable, que roda num iframe, o login abre em nova aba.
