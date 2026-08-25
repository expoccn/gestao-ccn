# Validação Frontend CCN

## Status

Refatoração estrutural concluída e validada estaticamente.

## Rotas revisadas

- [x] `/` Visão Executiva
- [x] `/faturamento`
- [x] `/carteira-previsao`
- [x] `/portfolio-pac`
- [x] `/coordenadores`
- [x] `/projetos`
- [x] `/qualidade-dados`
- [x] `/relatorios`
- [x] `/login`
- [x] `/alterar-senha`
- [x] `/usuarios`
- [x] 404 e boundary global de erro

As rotas antigas específicas do projeto-base foram removidas do route tree e da navegação.

## Componentes revisados

- [x] AppShell
- [x] Sidebar desktop
- [x] MobileNav
- [x] Header e filtros
- [x] ThemeToggle
- [x] KpiCard
- [x] Panel
- [x] PageState
- [x] EmptyState
- [x] StatusBadge
- [x] AuthGate
- [x] AuthShell
- [x] Gráficos CCN (mensal, filial, unidades, PAC e coordenadores)
- [x] Componentes Radix/UI genéricos mantidos sem dependência do domínio antigo

## Tema claro e escuro

- [x] Tokens semânticos presentes em `:root` e `.dark`.
- [x] Dashboard sem cores hex hardcoded nos componentes ativos.
- [x] Login e troca de senha convertidos para os mesmos tokens de tema.
- [x] Sidebar/logo adaptados para claro e escuro.
- [x] Recharts utiliza variáveis CSS para eixos, grids, séries e tooltips.
- [x] Contraste WCAG AA verificado para texto semântico principal/muted/primary/success/warning/critical/blue sobre cards em ambos os temas (mínimo medido: 4,68:1 no claro e 5,10:1 no escuro).
- [x] Preferência persistida em `ccn-gestao-theme`.

## Dados e regras

- [x] Mock normalizado extraído das bases fornecidas.
- [x] Realizado 2026 conferido: R$ 22.242.450,09.
- [x] Carteira 2026 conferida: R$ 13.953.055,00.
- [x] Previsão 2026 conferida: R$ 36.195.505,09.
- [x] Divergência de R$ 5 entre soma das linhas e total declarado da carteira 2026 identificada e sinalizada na interface.
- [x] PAC: 213 projetos / 104 concluídos / 109 ativos.
- [x] Busca de projeto/CC/coordenador funcional onde exibida.
- [x] Filtros de ano/filial/unidade aplicados às visões financeiras.
- [x] Ausência de realizado 2027 mostrada como `Não disponível`.
- [x] Nenhum comparativo 2025 inventado.

## Verificações técnicas executadas

- [x] 90 arquivos `.ts/.tsx` passaram por análise de sintaxe com TypeScript 5.8.3.
- [x] Tipos e helpers puros do domínio CCN passaram em `tsc --strict`.
- [x] Imports locais verificados: nenhum caminho quebrado encontrado.
- [x] Declarações `createFileRoute` comparadas com `routeTree.gen.ts`.
- [x] Nenhuma rota antiga permaneceu no route tree.
- [x] Varredura de referências visuais/domínio antigo concluída.
- [x] JSON de dados validado e totais recalculados.
- [x] Script reproduzível incluído em `npm run validate:ccn`.

## Limitação do ambiente de validação

Não foi possível executar `npm install`/`npm run build` neste ambiente porque o registro npm estava inacessível (`EAI_AGAIN`) e não havia cache local das dependências. Portanto, esta entrega possui validação estática/sintática/estrutural e de dados, mas **não deve ser registrada como build Vite executado com sucesso** até que as dependências sejam instaladas em um ambiente com acesso ao npm.

Ao abrir o projeto em um ambiente normal, executar:

```bash
npm install
npm run build
npm run dev
```

O `routeTree.gen.ts` incluído já corresponde às rotas atuais; o plugin TanStack poderá regenerá-lo durante o ciclo normal de desenvolvimento.

## Integração n8n — revisão adicional

- `GET /snapshot` envia `Authorization: Bearer <access_token>` quando a API está configurada.
- Resposta `401` no snapshot dispara expiração da sessão local.
- `PacProject.margem_pct_atual` e `PacHistoryPoint.margem_pct` aceitam `null` conforme a fonte.
- Projetos sem margem percentual exibem `N/D` nas telas revisadas, sem converter ausência em `0,0%`.
- `.env.example` permite uma base única `VITE_CCN_API_BASE_URL=https://SEU-N8N/webhook/ccn`; `VITE_AUTH_API_BASE_URL` pode permanecer vazio.
- Validador `npm run validate:ccn`: aprovado após a integração.
- Scan de sintaxe TypeScript/TSX: 90 arquivos, 0 erros de sintaxe.

O build Vite completo continua dependente das dependências npm do projeto; o diretório entregue não contém `node_modules`.

## Importação de dados — validação adicional

A nova rota `/importacao-dados` e o parser do `PainelUnificado_JSX.zip` foram validados. O teste real extraiu 213 projetos, 104 concluídos, 9 coordenadores, R$ 22.242.450,09 de realizado, R$ 13.953.055 de carteira 2026 e R$ 9.821.007 de carteira 2027. Consulte `VALIDACAO_FRONTEND_IMPORTACAO_CCN.md` para os detalhes.
