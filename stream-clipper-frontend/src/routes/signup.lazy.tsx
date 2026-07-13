import { createLazyFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../lib/validations/auth.schema';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthInput } from '../components/auth/AuthInput';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { z } from 'zod';

type SignupFormValues = z.infer<typeof registerSchema>;

export const Route = createLazyFileRoute('/signup')({
  component: SignupPage,
});

function SignupPage() {
  const { signup, isSigningUp } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const password = watch('password', '');

  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length > 8) score += 25;
    if (pwd.match(/[a-z]/)) score += 25;
    if (pwd.match(/[A-Z]/)) score += 25;
    if (pwd.match(/[0-9]/)) score += 25;
    return score;
  };

  const strength = calculateStrength(password);
  
  const getStrengthColor = (score: number) => {
    if (score <= 25) return 'bg-red-500';
    if (score <= 50) return 'bg-orange-500';
    if (score <= 75) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const onSubmit = async (data: SignupFormValues) => {
    console.log('Submitting form with data:', data);
    try {
      await signup(data);
      console.log('Signup successful, redirecting...');
      navigate({ to: '/login' });
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  const onFormError = (errors: any) => {
    console.log('Form validation errors:', errors);
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) {
      import('sonner').then(({ toast }) => toast.error(firstError.message));
    } else {
      import('sonner').then(({ toast }) => toast.error("Please fill all fields correctly."));
    }
  };

  return (
    <AuthCard title="Create an account" subtitle="Join us today and start your journey">
      <form onSubmit={handleSubmit(onSubmit, onFormError)} className="space-y-6 mt-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-gray-300 block mb-1.5">
              Full Name
            </label>
            <AuthInput
              type="text"
              placeholder="John Doe"
              {...register('name')}
              error={errors.name}
            />
          </div>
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
            <label className="text-sm font-medium text-slate-700 dark:text-gray-300 block mb-1.5">
              Password
            </label>
            <AuthInput
              type="password"
              placeholder="••••••••"
              {...register('password')}
              error={errors.password}
            />
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-500 dark:text-gray-400">Password strength</span>
                  <span className={`text-xs font-medium ${
                    strength <= 25 ? 'text-red-500 dark:text-red-400' : 
                    strength <= 50 ? 'text-orange-500 dark:text-orange-400' : 
                    strength <= 75 ? 'text-yellow-500 dark:text-yellow-400' : 'text-emerald-500 dark:text-emerald-400'
                  }`}>
                    {strength <= 25 ? 'Weak' : strength <= 50 ? 'Medium' : strength <= 75 ? 'Good' : 'Strong'}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${getStrengthColor(strength)}`}
                    style={{ width: `${strength}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-gray-300 block mb-1.5">
              Confirm Password
            </label>
            <AuthInput
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword')}
              error={errors.confirmPassword}
            />
          </div>
        </div>

        <div className="flex items-start">
          <div className="flex items-center h-5">
            <input
              id="terms"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 dark:border-gray-600 bg-white dark:bg-white/5 text-purple-600 focus:ring-purple-500/50"
              {...register('terms')}
            />
          </div>
          <div className="ml-2 text-sm">
            <label htmlFor="terms" className="text-slate-600 dark:text-gray-300">
              I agree to the{' '}
              <a href="#" className="text-cyan-600 dark:text-cyan-400 hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-cyan-600 dark:text-cyan-400 hover:underline">Privacy Policy</a>
            </label>
            {errors.terms && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errors.terms.message}</p>
            )}
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-purple-600 text-white rounded-lg h-11 font-medium hover:bg-purple-700 transition-colors"
          disabled={isSigningUp}
        >
          {isSigningUp ? 'Creating account...' : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-500 dark:text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
