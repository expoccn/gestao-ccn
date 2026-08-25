import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

export const Route = createFileRoute('/alterar-senha')({ component: ChangePasswordPage });

const validPassword = (value: string) =>
  value.length >= 8 &&
  value.length <= 72 &&
  /[A-Z]/.test(value) &&
  /[^A-Za-z0-9]/.test(value);

function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!validPassword(newPassword)) {
      setError('A nova senha deve ter de 8 a 72 caracteres, com pelo menos uma letra maiúscula e um caractere especial.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('A confirmação da nova senha não confere.');
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSuccess(true);
      window.setTimeout(() => void navigate({ to: '/login', replace: true }), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível alterar a senha.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'h-12 rounded-xl border-input bg-background text-base text-foreground shadow-none placeholder:text-muted-foreground focus-visible:border-primary/55 focus-visible:ring-2 focus-visible:ring-ring/30';

  return (
    <AuthShell>
      <div className="w-full max-w-[535px] rounded-[28px] border border-border bg-card px-6 py-8 text-card-foreground shadow-2xl sm:px-9 sm:py-10 lg:px-11 lg:py-11">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound className="h-5 w-5" /></span>
          <div><p className="text-sm font-medium text-primary">Segurança de acesso</p><h1 className="text-xl font-semibold">Alterar senha</h1></div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          {user?.must_change_password ? 'Por segurança, defina uma nova senha antes de acessar o dashboard.' : 'Atualize sua senha de acesso.'}
        </p>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <Field id="current-password" label="Senha atual" value={currentPassword} onChange={setCurrentPassword} className={inputClass} autoComplete="current-password" />
          <Field id="new-password" label="Nova senha" value={newPassword} onChange={setNewPassword} className={inputClass} autoComplete="new-password" />
          <Field id="confirm-password" label="Confirmar nova senha" value={confirmPassword} onChange={setConfirmPassword} className={inputClass} autoComplete="new-password" />
          <p className="rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-muted-foreground">Use de 8 a 72 caracteres, pelo menos uma letra maiúscula e um caractere especial.</p>
          {error ? <div className="rounded-xl border border-critical/25 bg-critical/10 px-4 py-3 text-sm text-critical" role="alert">{error}</div> : null}
          {success ? <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success"><CheckCircle2 className="h-4 w-4" />Senha alterada. Retornando ao login...</div> : null}
          <button className="flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-65" type="submit" disabled={submitting || success}>{submitting ? 'Salvando...' : 'Salvar nova senha'}</button>
        </form>
      </div>
    </AuthShell>
  );
}

function Field({ id, label, value, onChange, className, autoComplete }: { id: string; label: string; value: string; onChange: (value: string) => void; className: string; autoComplete: string }) {
  return <div className="space-y-2"><Label htmlFor={id} className="text-sm font-semibold">{label}</Label><Input id={id} type="password" value={value} onChange={(event) => onChange(event.target.value)} className={className} autoComplete={autoComplete} required /></div>;
}
