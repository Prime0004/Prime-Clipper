import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FieldError } from 'react-hook-form';

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: FieldError;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ className, type, error, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';

    return (
      <div className="w-full relative">
        <div className="relative">
          <input
            type={isPassword && showPassword ? 'text' : type}
            className={cn(
              "flex h-11 w-full rounded-lg border px-3 py-2 text-sm transition-all duration-200",
              "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10",
              "text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-400",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus-visible:border-purple-500/50",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-red-500/50 focus-visible:ring-red-500/50 focus-visible:border-red-500/50",
              isPassword && "pr-10",
              className
            )}
            ref={ref}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-gray-400 dark:hover:text-white transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && (
          <p className="mt-1.5 ml-1 text-xs text-red-500 dark:text-red-400 animate-in fade-in slide-in-from-top-1">
            {error.message}
          </p>
        )}
      </div>
    );
  }
);

AuthInput.displayName = 'AuthInput';
