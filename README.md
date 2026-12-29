# Finance AI

Plataforma de gestão financeira pessoal. Você registra receitas, despesas e investimentos, acompanha o mês num dashboard e, no plano premium, gera relatórios com dicas personalizadas por IA.

## Funcionalidades

- Cadastro, edição e exclusão de transações, com categoria e método de pagamento
- Dashboard mensal com saldo, totais por tipo e gastos por categoria
- Plano gratuito com até 10 transações por mês
- Plano premium (assinatura via Stripe) com transações ilimitadas e relatórios de IA (até 5 por dia)

## Tecnologias

- [Next.js 15](https://nextjs.org) (App Router e Server Actions) com React 19 e TypeScript
- [Clerk](https://clerk.com) para autenticação
- [Prisma](https://www.prisma.io) com PostgreSQL
- [Stripe](https://stripe.com) para assinaturas
- [OpenAI](https://platform.openai.com) para os relatórios
- Tailwind CSS e shadcn/ui

## Como rodar localmente

Pré-requisitos: Node.js 20.9 ou superior e um banco PostgreSQL.

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run dev
```

Se o arquivo `.env.example` não existir, crie o `.env` com as variáveis da tabela abaixo. O app abre em [http://localhost:3000](http://localhost:3000).

## Variáveis de ambiente

O servidor confere as variáveis ao iniciar e não sobe se faltar alguma obrigatória.

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Sim | URL de conexão do PostgreSQL |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Sim | Chave pública do Clerk |
| `CLERK_SECRET_KEY` | Sim | Chave secreta do Clerk |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Não | Segredo do webhook do Clerk, necessário para apagar os dados de quem exclui a conta |
| `STRIPE_SECRET_KEY` | Sim | Chave secreta do Stripe |
| `STRIPE_WEBHOOK_SECRET` | Sim | Segredo do webhook do Stripe |
| `STRIPE_PREMIUM_PLAN_PRICE_ID` | Sim | ID do preço do plano premium no Stripe |
| `NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL` | Sim | URL do portal do cliente do Stripe |
| `APP_URL` | Sim | URL pública do app, usada no retorno do checkout |
| `OPENAI_API_KEY` | Não | Chave da OpenAI. Sem ela, o relatório de IA devolve um exemplo fixo |

## Webhooks

Configure dois webhooks apontando para o app publicado:

| Serviço | URL | Eventos |
| --- | --- | --- |
| Stripe | `/api/webhooks/stripe` | `invoice.paid`, `customer.subscription.deleted` |
| Clerk | `/api/webhooks/clerk` | `user.deleted` |

Quando alguém exclui a conta, o webhook do Clerk cancela a assinatura ativa no Stripe e apaga as transações e os relatórios dessa pessoa.

Para testar o webhook do Stripe localmente, use a [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera o cliente do Prisma e o build de produção |
| `npm run start` | Inicia o build de produção |
| `npm run lint` | Roda o ESLint |

## Deploy na Vercel

1. Cadastre as variáveis de ambiente no projeto da Vercel.
2. Aplique as migrations no banco de produção antes do deploy: `npx prisma migrate deploy`.
3. Configure os webhooks do Stripe e do Clerk com a URL de produção.

Cada push e pull request roda o CI (audit, lint, tipos e build), e o Dependabot abre pull requests semanais com atualizações de dependências.
