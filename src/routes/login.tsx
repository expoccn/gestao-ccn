import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

export const Route = createFileRoute('/login')({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Informe usuário e senha.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await login(username, password);
      await navigate({ to: response.user.must_change_password ? '/alterar-senha' : '/', replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível concluir o acesso.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'h-14 rounded-xl border-input bg-background text-base text-foreground shadow-none placeholder:text-muted-foreground focus-visible:border-primary/55 focus-visible:ring-2 focus-visible:ring-ring/30';

  return (
    <AuthShell>
      <div className="w-full max-w-[520px] rounded-[28px] border border-border bg-card px-6 py-8 text-card-foreground shadow-2xl sm:px-9 sm:py-10 lg:px-11 lg:py-11">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Portal de Gestão</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[1.85rem]">Acesso ao Sistema</h2>
          <p className="mt-2 text-sm text-muted-foreground">Entre com suas credenciais para acessar a dashboard CCN.</p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2.5">
            <Label htmlFor="username" className="text-sm font-semibold">Usuário</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
              <Input id="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} className={`${inputClass} pl-12 pr-4`} placeholder="Digite seu usuário" autoFocus />
            </div>
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-sm font-semibold">Senha</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
              <Input id="password" autoComplete="current-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} className={`${inputClass} px-12`} placeholder="Digite sua senha" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error ? <div className="rounded-xl border border-critical/25 bg-critical/10 px-4 py-3 text-sm text-critical" role="alert">{error}</div> : null}
          <button className="flex h-14 w-full items-center justify-center rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-65" type="submit" disabled={submitting}>
            {submitting ? 'Verificando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-8 border-t border-border pt-6">
          <div className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><ShieldCheck className="h-5 w-5" /></span>
            <div><p className="text-sm font-semibold">Acesso restrito</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">Ambiente de gestão executiva da CCN Automação.</p></div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
