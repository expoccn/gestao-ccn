# Validação Frontend CCN — Importação de Dados

## Status

A alteração para importação controlada de `PainelUnificado_JSX.zip` foi concluída e validada estaticamente e contra o arquivo real fornecido.

## Alterações validadas

- [x] Nova rota `/importacao-dados`, restrita a usuários `ADMIN`.
- [x] Nova entrada **Importação de Dados** na navegação desktop e móvel para ADMIN.
- [x] ZIP aberto no navegador; o binário não é enviado ao n8n.
- [x] Limite de ZIP: 5 MB.
- [x] Limite de arquivos no ZIP: 30 entradas.
- [x] Limite de conteúdo extraído: 10 MB.
- [x] CRC32 solicitado ao JSZip.
- [x] Busca única por `Dashboard.jsx` e `faturamentoHtml.js`.
- [x] Parser sem `eval` e sem `new Function` para os dados vindos do ZIP.
- [x] SHA-256 calculado no navegador e enviado como metadado.
- [x] Preview e comparação com a base atual antes da confirmação.
- [x] Envio autenticado por Bearer para `POST /importacao/commit`.
- [x] Invalidação de `ccn-snapshot` e `ccn-health` após sucesso.
- [x] Exibição da última importação retornada por `/health`.
- [x] Componentes utilizam tokens semânticos já existentes; compatíveis com tema claro e escuro.

## Teste com o ZIP real

Arquivo testado: `PainelUnificado_JSX.zip`.

Resultado da extração local:

- SHA-256: `460633a23068453338df32ef33889d22c7af581f9247b7267aceb79cea20eb84`
- `Dashboard.jsx`: `jsx_export/Dashboard.jsx`
- `faturamentoHtml.js`: `jsx_export/faturamentoHtml.js`
- Projetos PAC: **213**
- Projetos concluídos: **104**
- Coordenadores: **9**
- Faturamento realizado: **R$ 22.242.450,09**
- Carteira 2026, soma das linhas: **R$ 13.953.055,00**
- Carteira 2027, soma das linhas: **R$ 9.821.007,00**
- Projetos sem margem % atual: **30**
- Linhas de carteira: **5 em 2026 + 12 em 2027**

Alertas conhecidos foram preservados: diferença de +R$ 5 em 2026, -R$ 2 em 2027 e 30 projetos sem margem percentual atual.

## Verificações técnicas

- [x] `npm run validate:ccn`: aprovado — 94 arquivos TS/TSX com imports locais resolvidos e 12 rotas conferidas.
- [x] Transpile sintático com TypeScript 5.8.3: **94 arquivos TS/TSX**, sem erro sintático.
- [x] Parser executado de verdade contra o ZIP fornecido: aprovado.
- [x] `routeTree.gen.ts` contém `/importacao-dados`.
- [x] Dependência `jszip ^3.10.1` registrada em `package.json`.

## Build Vite

O build completo foi tentado, mas o diretório desta execução não possui `node_modules`; `npm run build` retornou `vite: not found`. Em seguida, `npm install` foi tentado e expirou por timeout neste ambiente, portanto **não foi possível executar o build Vite completo aqui**.

No ambiente de desenvolvimento/deploy, executar:

```bash
npm install
npm run validate:ccn
npm run build
```

O gerenciador de pacotes deve atualizar o lockfile ao instalar a nova dependência `jszip`.

## Resultado

**APROVADO estaticamente e funcionalmente no parser do ZIP real; pendente apenas smoke/build no ambiente com dependências instaladas e teste contra os webhooks reais do n8n.**
