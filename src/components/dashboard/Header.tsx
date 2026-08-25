import { CalendarDays, Search, SlidersHorizontal } from 'lucide-react';
import { ThemeToggle } from '@/components/dashboard/ThemeToggle';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import type { CcnBranch, CcnUnit, CcnYear } from '@/types/ccn';

export type HeaderFilterScope = 'all' | 'business' | 'search' | 'none';
const selectClass = 'h-10 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-accent focus:ring-2 focus:ring-ring';

export function Header({ title, description, filterScope = 'all' }: { title: string; description?: string | undefined; filterScope?: HeaderFilterScope | undefined }) {
  const { year, setYear, branch, setBranch, unit, setUnit, search, setSearch } = useCcnFilters();
  const showBusinessFilters = filterScope === 'all' || filterScope === 'business';
  const showSearch = filterScope === 'all' || filterScope === 'search';

  return (
    <header className="border-b border-border pb-4">
      <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">CCN Automação</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight xl:text-[1.85rem]">{title}</h1>
          {description ? <p className="mt-1 max-w-4xl text-sm text-muted-foreground">{description}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showBusinessFilters ? (
            <>
              <label className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <select value={year} onChange={(event) => setYear(Number(event.target.value) as CcnYear)} className={`${selectClass} pl-9`} aria-label="Ano">
                  <option value={2026}>Ano: 2026</option>
                  <option value={2027}>Ano: 2027</option>
                </select>
              </label>
              <select value={branch} onChange={(event) => setBranch(event.target.value as CcnBranch)} className={selectClass} aria-label="Filial">
                <option value="total">Filial: Todas</option><option value="sp">Filial: São Paulo</option><option value="rj">Filial: Rio de Janeiro</option>
              </select>
              <select value={unit} onChange={(event) => setUnit(event.target.value as CcnUnit)} className={selectClass} aria-label="Unidade de negócio">
                <option value="total">Unidade: Todas</option><option value="PRED">Unidade: PRED</option><option value="MAN">Unidade: MAN</option><option value="CMD">Unidade: CMD</option><option value="LOC">Unidade: LOC</option>
              </select>
            </>
          ) : null}

          {showSearch ? (
            <label className="relative min-w-[210px] flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar projeto, CC ou coordenador..." className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-xs text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring sm:w-[260px]" />
            </label>
          ) : <span className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground sm:flex"><SlidersHorizontal className="h-4 w-4" /> Gestão CCN</span>}
          <div className="lg:hidden"><ThemeToggle compact /></div>
        </div>
      </div>
    </header>
  );
}
