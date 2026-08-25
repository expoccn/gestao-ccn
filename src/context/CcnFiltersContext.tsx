import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CcnBranch, CcnUnit, CcnYear } from '@/types/ccn';

interface CcnFiltersValue {
  year: CcnYear;
  branch: CcnBranch;
  unit: CcnUnit;
  search: string;
  setYear: (value: CcnYear) => void;
  setBranch: (value: CcnBranch) => void;
  setUnit: (value: CcnUnit) => void;
  setSearch: (value: string) => void;
  reset: () => void;
}

const CcnFiltersContext = createContext<CcnFiltersValue | null>(null);

export function CcnFiltersProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState<CcnYear>(2026);
  const [branch, setBranch] = useState<CcnBranch>('total');
  const [unit, setUnit] = useState<CcnUnit>('total');
  const [search, setSearch] = useState('');

  const value = useMemo<CcnFiltersValue>(() => ({
    year,
    branch,
    unit,
    search,
    setYear,
    setBranch,
    setUnit,
    setSearch,
    reset: () => {
      setYear(2026);
      setBranch('total');
      setUnit('total');
      setSearch('');
    },
  }), [year, branch, unit, search]);

  return <CcnFiltersContext.Provider value={value}>{children}</CcnFiltersContext.Provider>;
}

export function useCcnFilters() {
  const value = useContext(CcnFiltersContext);
  if (!value) throw new Error('useCcnFilters deve ser usado dentro de CcnFiltersProvider');
  return value;
}
