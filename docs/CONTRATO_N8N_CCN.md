# Contrato n8n → Frontend CCN

## Endpoint consolidado

```text
GET /snapshot
```

Resposta esperada:

```ts
type CcnSnapshot = {
  pac: {
    portfolio: { history: PacHistoryPoint[] };
    coordenadores: PacCoordinator[];
    projetos: PacProject[];
    meta: {
      total_projetos: number;
      total_concluidos: number;
      total_ativos: number;
      mes_referencia: string;
      margem_rs_total: number;
      margem_pct_total: number;
      hora_rs: number;
    };
  };
  faturamento: {
    months: string[];
    monthlySP: Array<number | null>;
    monthlyRJ: Array<number | null>;
    totals: { sp: number; rj: number; total: number };
    catLabels: Array<'PRED' | 'MAN' | 'CMD' | 'LOC'>;
    catMonthlySP: Record<'PRED' | 'MAN' | 'CMD' | 'LOC', Array<number | null>>;
    catMonthlyRJ: Record<'PRED' | 'MAN' | 'CMD' | 'LOC', Array<number | null>>;
    catTotals: Record<'total' | 'sp' | 'rj', CategoryValues>;
    carteiraData: Record<'2026' | '2027', CarteiraYearData>;
  };
};
```

Os tipos completos estão em `src/types/ccn.ts` e o exemplo completo está em `src/data/ccn-mock.json`.

## Regra de ausência de dados

Ausência de dado deve ser representada por `null` ou ausência explícita conforme o campo. O workflow **não deve preencher ausência com zero** apenas para completar séries.

Exemplo: faturamento realizado de 2027 não existe na base atual e a UI apresenta `Não disponível`.

## Regra de previsão atual

Para 2026, a interface aplica a mesma regra da fonte atual:

```text
Previsão anual = faturamento realizado + carteira 2026
```

Para 2027, sem realizado disponível:

```text
Previsão exibida = carteira informada 2027
```

Quando a origem passar a fornecer realizado de 2027, o contrato poderá ser ampliado sem alterar a arquitetura das páginas.

## Filtros

Filtros financeiros globais:

- `year`: 2026 | 2027
- `branch`: total | sp | rj
- `unit`: total | PRED | MAN | CMD | LOC

PAC não possui hoje filial/unidade na fonte. Por isso suas páginas não fingem aplicar esses recortes.
