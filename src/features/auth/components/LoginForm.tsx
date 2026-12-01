import { lazy, Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/forms/TextField';
import { ROUTES } from '@/constants/routes';
import { apiConfig } from '@/services/api/apiConfig';
import { getApiError } from '@/utils/apiError';
import { loginSchema } from '../schemas/loginSchema';
import type { LoginFormValues } from '../schemas/loginSchema';
import { useLoginMutation } from '../services/authApi';

/** Dev/mock-only helper – lazy so it (and the demo credentials) stay out of the real-API flow. */
const DemoLoginHelper = lazy(() => import('./DemoLoginHelper'));

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginFormValues) => {
    setBanner(null);
    try {
      const res = await login(values).unwrap();
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? (res.user.role === 'admin' ? ROUTES.admin : ROUTES.home), { replace: true });
    } catch (err) {
      const e = getApiError(err);
      if (e.code === 'INVALID_CREDENTIALS') {
        const left = e.details?.attemptsLeft;
        setError('password', { message: left ? `Incorrect email or password. ${left} attempts left.` : e.message });
        setBanner('We couldn’t sign you in. Check your details — or, if your account is inactive, contact an admin.');
      } else {
        setBanner(e.message);
      }
    }
  };

  const fillDemo = (account: { email: string; password: string }) => {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
    void handleSubmit(onSubmit)();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5" aria-label="Sign in">
      {banner && (
        <div role="alert" className="flex items-start gap-3 rounded-md border border-status-rejected/50 bg-status-rejected/10 px-3.5 py-3 text-small text-ink">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-status-rejected" aria-hidden />
          {banner}
        </div>
      )}
      <TextField label="Work email" type="email" autoComplete="email" placeholder="name@company.com" leftIcon={<Mail />} error={errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="••••••••••"
        leftIcon={<Lock />}
        error={errors.password?.message}
        rightSlot={
          <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="text-ink-muted hover:text-ink">
            {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        }
        {...register('password')}
      />
      <Button type="submit" fullWidth loading={isLoading}>
        Sign in
      </Button>
      <p className="flex items-center justify-center gap-2 text-center text-small text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden /> Accounts are created by your admin. Need access? Contact HR.
      </p>

      {apiConfig.useMock && (
        <Suspense fallback={null}>
          <DemoLoginHelper onPick={fillDemo} disabled={isLoading} />
        </Suspense>
      )}
    </form>
  );
}
