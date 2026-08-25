import {
  BarChart3,
  BriefcaseBusiness,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Database,
  FileUp,
  FileText,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  UserRound,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useRouterState } from '@tanstack/react-router';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/dashboard/ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { useCcnData } from '@/hooks/useCcnData';
import { CCN_DATA_MODE } from '@/services/ccn';

type NavPath = '/' | '/faturamento' | '/carteira-previsao' | '/portfolio-pac' | '/coordenadores' | '/projetos' | '/qualidade-dados' | '/relatorios' | '/usuarios' | '/importacao-dados';
type NavItem = { label: string; to: NavPath; icon: LucideIcon };

const navGroups: Array<{ label?: string; items: NavItem[] }> = [
  { items: [{ label: 'Visão Executiva', to: '/', icon: LayoutDashboard }] },
  {
    label: 'Comercial / Financeiro',
    items: [
      { label: 'Faturamento', to: '/faturamento', icon: CircleDollarSign },
      { label: 'Carteira & Previsão', to: '/carteira-previsao', icon: BriefcaseBusiness },
    ],
  },
  {
    label: 'PAC / Projetos',
    items: [
      { label: 'Portfólio PAC', to: '/portfolio-pac', icon: FolderKanban },
      { label: 'Coordenadores', to: '/coordenadores', icon: UsersRound },
      { label: 'Projetos', to: '/projetos', icon: ClipboardList },
    ],
  },
  {
    label: 'Gestão',
    items: [
      { label: 'Qualidade dos Dados', to: '/qualidade-dados', icon: Database },
      { label: 'Relatórios', to: '/relatorios', icon: FileText },
    ],
  },
];

function NavLink({ item, compact = false }: { item: NavItem; compact?: boolean }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const Icon = item.icon;
  const active = item.to === '/' ? pathname === '/' : pathname === item.to || pathname.startsWith(`${item.to}/`);
  return (
    <Link
      to={item.to}
      className={cn(
        compact
          ? 'flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors'
          : 'flex h-10 w-full items-center gap-3 rounded-lg border-l-2 px-3 text-sm transition-colors',
        active
          ? compact
            ? 'border-primary/40 bg-primary/10 text-primary'
            : 'border-primary bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-sm'
          : compact
            ? 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
            : 'border-transparent font-normal text-sidebar-foreground/75 hover:bg-accent hover:text-sidebar-foreground',
      )}
    >
      <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.9} />
      <span className="whitespace-nowrap">{item.label}</span>
    </Link>
  );
}

export function MobileNav() {
  const { user, logout } = useAuth();
  const items = navGroups.flatMap((group) => group.items);
  return (
    <div className="space-y-3 lg:hidden">
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
        <img src="/ccn-logo-white.png" alt="CCN Automação" className="w-[128px] brightness-0 dark:brightness-100" />
        <div className="flex items-center gap-1.5">
          <ThemeToggle compact />
          <Link to="/alterar-senha" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-primary" aria-label="Alterar senha"><KeyRound className="h-4 w-4" /></Link>
          <button type="button" onClick={() => void logout()} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-critical" aria-label="Sair"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
      <nav className="dashboard-scrollbar flex gap-2 overflow-x-auto pb-1">
        {items.map((item) => <NavLink key={item.to} item={item} compact />)}
        {user?.role === 'ADMIN' ? <>
          <NavLink item={{ label: 'Importação de Dados', to: '/importacao-dados', icon: FileUp }} compact />
          <NavLink item={{ label: 'Usuários', to: '/usuarios', icon: UsersRound }} compact />
        </> : null}
      </nav>
    </div>
  );
}

export function Sidebar() {
  const dataQuery = useCcnData();
  const { user, logout } = useAuth();
  const dataReady = Boolean(dataQuery.data) && !dataQuery.isError;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-[92px] shrink-0 items-center justify-between px-5">
        <img src="/ccn-logo-white.png" alt="CCN Automação" className="w-[154px] object-contain brightness-0 dark:brightness-100" />
        <ThemeToggle compact />
      </div>

      <nav className="dashboard-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map((group, groupIndex) => (
          <div key={group.label || 'main'} className={cn(groupIndex ? 'mt-4' : '')}>
            {group.label ? <p className="px-3 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">{group.label}</p> : null}
            <div className="space-y-1">
              {group.items.map((item) => <NavLink key={item.to} item={item} />)}
            </div>
          </div>
        ))}

        {user?.role === 'ADMIN' ? (
          <div className="mt-4">
            <p className="px-3 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">Administração</p>
            <NavLink item={{ label: 'Importação de Dados', to: '/importacao-dados', icon: FileUp }} />
            <NavLink item={{ label: 'Usuários', to: '/usuarios', icon: UsersRound }} />
          </div>
        ) : null}
      </nav>

      <div className="mx-3 mb-2 rounded-xl border border-sidebar-border bg-card px-3 py-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">CCN Gestão</p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] text-muted-foreground">
              <span className={cn('h-1.5 w-1.5 rounded-full', dataReady ? 'bg-success' : dataQuery.isPending ? 'bg-warning' : 'bg-critical')} />
              {dataReady ? (CCN_DATA_MODE === 'mock' ? 'Base validada · mock local' : 'Dados n8n disponíveis') : dataQuery.isPending ? 'Carregando dados' : 'Dados indisponíveis'}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
        </div>
      </div>

      <div className="mx-3 mb-3 flex shrink-0 items-center gap-3 rounded-xl border border-sidebar-border bg-card px-3 py-3">
        <UserRound className="h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user?.display_name || user?.username || 'Usuário'}</p>
          <p className="truncate text-[10px] uppercase tracking-wide text-muted-foreground">{user?.role === 'ADMIN' ? 'Administrador' : 'Usuário'}</p>
        </div>
        <div className="flex items-center gap-1">
          <Link to="/alterar-senha" className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-primary" aria-label="Alterar senha"><KeyRound className="h-4 w-4" /></Link>
          <button type="button" onClick={() => void logout()} className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-critical" aria-label="Sair"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
    </aside>
  );
}
