# Guia do aluno — seu "ManyChat" grátis no Instagram

Em 10 minutos você terá seu próprio app de automação: a pessoa comenta uma palavra no seu post e recebe sua mensagem no direct, na hora.

## Antes de começar

- Sua conta do Instagram precisa ser **profissional** (Criador de conteúdo ou Empresa).
  No Instagram: Configurações → Tipo de conta e ferramentas.
- No Instagram: Configurações → Mensagens e respostas aos stories → Controles de mensagens → ative **Permitir acesso às mensagens**.

## Passo 1 — Seu app (Lovable)

1. Abra o link do projeto que o professor enviou e clique em **Remix**.
2. Clique em **Publish**. Guarde o endereço do seu app (algo como `seu-app.lovable.app`).

## Passo 2 — Conta e chave do Zernio

O Zernio é o serviço que envia as DMs.

1. Crie sua conta em [zernio.com](https://zernio.com).
2. Abra [zernio.com/dashboard/api-keys](https://zernio.com/dashboard/api-keys) e clique em **Create API key**.
3. **Copie a chave na hora**: ela começa com `sk_` e só aparece uma vez.

> Não mande sua chave para ninguém, nem no grupo da turma. Quem tiver a chave consegue mandar mensagens pelo seu Instagram.
> Se vazar, apague a chave nessa mesma página e crie outra.

## Passo 3 — Conectar

1. Abra o seu app publicado, cole a chave e clique em **Conectar**.
2. Na aba **Instagram**, clique em **Conectar Instagram** e faça o login oficial do Instagram.

## Passo 4 — Sua primeira automação

1. Clique em **Nova automação** e escolha **Isca digital**.
2. Escolha o post, troque a palavra-chave, o texto e o **link do botão**.
3. Confira a prévia no celular ao lado e clique em **Salvar automação**.
4. Teste de **outra conta do Instagram**: comente a palavra no post. A DM chega em segundos.
   Se você comentar com a própria conta, não recebe nada.

## Quanto custa

O app não tem mensalidade. O Zernio tem uma faixa grátis por mês: **2 contas conectadas**, **2.000 execuções de automação** e **10.000 mensagens**.
Para um Instagram com até cerca de 2.000 DMs por mês, não há custo. Confira os valores atuais em zernio.com/pricing.

## Problemas comuns

| O que acontece | Por quê / o que fazer |
|---|---|
| "Chave inválida" | A chave foi copiada pela metade ou apagada. Crie outra. |
| A DM não chegou | A automação só responde comentários feitos **depois** de ser ativada. Comente de novo. |
| Falhou no relatório | A pessoa bloqueia mensagens de quem ela não segue, ou o comentário tem mais de 7 dias. |
| "Esse post já tem uma automação ativa" | Cada post aceita uma automação ativa. Pause a outra primeiro. |
| Aviso "Reconectar" | Você trocou a senha do Instagram. Vá em Instagram → Reconectar. |
| Quero testar sem conectar | Na primeira tela, clique em **Explorar no modo demonstração**. |
