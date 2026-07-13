import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '../lib/validations/auth.schema';
import { AuthCard } from '../components/auth/AuthCard';
import { AuthInput } from '../components/auth/AuthInput';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';
import { z } from 'zod';

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const Route = createLazyFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { forgotPassword, isSendingReset } = useAuth();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    try {
      await forgotPassword(data);
      setIsSubmitted(true);
    } catch (error) {
      // Handled in mutation
    }
  };

  if (isSubmitted) {
    return (
      <AuthCard 
        title="Check your email" 
        subtitle="We've sent a password reset link to your email."
      >
        <div className="text-center mt-8 space-y-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex justify-center">
            <svg 
              className="h-16 w-16 text-emerald-500" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
          </div>
          <p className="text-slate-500 dark:text-gray-400 text-sm">
            Didn't receive the email? Check your spam folder or try again.
          </p>
          <div className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setIsSubmitted(false)}
            >
              Try again
            </Button>
            <Link to="/login" className="block">
              <Button variant="ghost" className="w-full">
                Back to login
              </Button>
            </Link>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard 
      title="Forgot password?" 
      subtitle="No worries, we'll send you reset instructions."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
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

        <Button type="submit" className="w-full" isLoading={isSendingReset}>
          Reset password
        </Button>

        <p className="text-center text-sm text-slate-500 dark:text-gray-400 mt-6">
          Remember your password?{' '}
          <Link to="/login" className="font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
            Back to login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
