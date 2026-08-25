# CCN Automação · Gestão Executiva

Frontend React/TypeScript da dashboard executiva CCN, reconstruído sobre a arquitetura do projeto-base e adaptado para os dados de **Faturamento, Carteira & Previsão e PAC/Projetos**.

## Escopo desta versão

A interface antiga de infraestrutura/data center foi removida do domínio visual e funcional. Permaneceram apenas as estruturas genéricas úteis: TanStack Router/Start, React Query, autenticação, administração de usuários, shell responsivo, sidebar, tema claro/escuro e componentes de UI.

Rotas disponíveis:

- `/` — Visão Executiva
- `/faturamento` — Faturamento realizado
- `/carteira-previsao` — Carteira e previsão anual
- `/portfolio-pac` — Visão consolidada do PAC
- `/coordenadores` — Indicadores por coordenador
- `/projetos` — Portfólio detalhado com filtros e paginação
- `/qualidade-dados` — Cobertura das fontes e estado da integração
- `/relatorios` — Estrutura preparada; geração aguarda workflows n8n
- `/login` — Acesso
- `/alterar-senha` — Troca de senha
- `/usuarios` — Administração de usuários (ADMIN)
- `/importacao-dados` — Upload, validação e confirmação da base CCN (ADMIN)

## Dados usados agora

Enquanto os workflows n8n não estão publicados, o frontend usa `src/data/ccn-mock.json`, extraído das bases fornecidas e normalizado no mesmo contrato que a API deverá devolver.

Cobertura atual:

- PAC: 213 projetos, 104 concluídos, 109 ativos, referência Jun/26.
- Faturamento: realizado Jan–Ago/2026, SP/RJ, unidades PRED/MAN/CMD/LOC.
- Carteira: 2026 e 2027.
- Faturamento realizado consolidado da base atual: R$ 22.242.450,09.
- Carteira 2026: R$ 13.953.055,00.
- Previsão 2026 pela regra atual `realizado + carteira`: R$ 36.195.505,09.

Observação de qualidade: o total declarado da carteira 2026 na fonte é R$ 13.953.050,00, enquanto a soma das linhas é R$ 13.953.055,00. O frontend usa a soma das linhas para manter detalhamento e filtros reconciliados; a divergência de R$ 5 é exibida em **Qualidade dos Dados**.

Nenhum comparativo de 2025 foi inventado. Onde a fonte não possui dado — por exemplo faturamento realizado de 2027 — a UI apresenta **Não disponível**.

## Integração n8n

Copie `.env.example` para `.env` e configure quando os webhooks estiverem prontos:

```env
VITE_CCN_API_BASE_URL=https://seu-host/webhook/ccn
VITE_AUTH_API_BASE_URL=
```

O frontend consulta (o `/snapshot` envia `Authorization: Bearer <access_token>`):

```text
GET  {VITE_CCN_API_BASE_URL}/snapshot
GET  {VITE_CCN_API_BASE_URL}/health
POST {VITE_CCN_API_BASE_URL}/importacao/commit
POST {VITE_AUTH_API_BASE_URL}/auth/login
GET  {VITE_AUTH_API_BASE_URL}/auth/me
POST {VITE_AUTH_API_BASE_URL}/auth/logout
POST {VITE_AUTH_API_BASE_URL}/auth/change-password
GET  {VITE_AUTH_API_BASE_URL}/auth/admin-users
POST {VITE_AUTH_API_BASE_URL}/auth/admin-create-user
POST {VITE_AUTH_API_BASE_URL}/auth/admin-update-user
POST {VITE_AUTH_API_BASE_URL}/auth/admin-reset-password
```

O contrato do snapshot está documentado em `docs/CONTRATO_N8N_CCN.md`.

## Tema

A aplicação possui tema claro e escuro com persistência em `localStorage` (`ccn-gestao-theme`). Dashboard, autenticação, estados de loading/erro e administração utilizam tokens semânticos comuns de cor.

O conceito visual aprovado está em `docs/conceito-dashboard-ccn.png`.

## Execução

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

Validação estática adicional (não depende do build):

```bash
npm run validate:ccn
```

## Validação desta entrega

Veja `VALIDACAO_FRONTEND_CCN.md`.


## Importação de dados pelo frontend

A rota `/importacao-dados` é exclusiva para ADMIN. Ela recebe `PainelUnificado_JSX.zip`, abre o ZIP localmente com JSZip, valida limites de segurança, localiza `Dashboard.jsx` e `faturamentoHtml.js` e extrai PAC, Faturamento e Carteira sem executar código do arquivo. O ZIP bruto não é enviado ao n8n.

O frontend envia somente JSON normalizado para `POST /importacao/commit` com Bearer Token. Após sucesso, invalida o cache `ccn-snapshot` e recarrega a dashboard. O endpoint `/health` informa a última importação registrada.
