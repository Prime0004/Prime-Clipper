import { createLazyFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../lib/validations/auth.schema';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthInput } from '../components/auth/AuthInput';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { z } from 'zod';

type LoginFormValues = z.infer<typeof loginSchema>;

export const Route = createLazyFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const { login, isLoggingIn } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data);
      navigate({ to: '/' });
    } catch (error) {
      // Handled in mutation
    }
  };

  const onFormError = (errors: any) => {
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) {
      import('sonner').then(({ toast }) => toast.error(firstError.message));
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your account to continue">
      <form onSubmit={handleSubmit(onSubmit, onFormError)} className="space-y-6 mt-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-gray-300 block mb-1.5">
              Email Address
            </label>
            <AuthInput
              type="email"
              placeholder="name@example.com"
              {...register('email')}
              error={errors.email}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-sm text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <AuthInput
              type="password"
              placeholder="••••••••"
              {...register('password')}
              error={errors.password}
            />
          </div>
        </div>

        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 dark:border-gray-600 bg-white dark:bg-white/5 text-purple-600 focus:ring-purple-500/50"
            {...register('rememberMe')}
          />
          <label htmlFor="rememberMe" className="ml-2 block text-sm text-slate-600 dark:text-gray-300">
            Remember me for 30 days
          </label>
        </div>

        <Button type="submit" className="w-full" isLoading={isLoggingIn}>
          Sign in
        </Button>

        <p className="text-center text-sm text-slate-500 dark:text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
            Sign up
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
