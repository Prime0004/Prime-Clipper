import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/axios';
import { toast } from 'sonner';
import { z } from 'zod';
import { loginSchema, registerSchema, forgotPasswordSchema } from '../lib/validations/auth.schema';

type LoginPayload = z.infer<typeof loginSchema>;
type SignupPayload = z.infer<typeof registerSchema>;
type ForgotPasswordPayload = z.infer<typeof forgotPasswordSchema>;

export function useAuth() {
  const loginMutation = useMutation({
    mutationFn: async (data: LoginPayload) => {
      // Backend expects strictly { email, password }
      const payload = { email: data.email, password: data.password };
      const response = await api.post('/auth/login', payload);
      return response.data;
    },
    onSuccess: (data) => {
      const userData = data.data?.user || data.user || data;
      const token = data.data?.token || data.token;
      const userToStore = token ? { ...userData, token } : userData;
      localStorage.setItem('user', JSON.stringify(userToStore));
      toast.success('Successfully logged in!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || error.response?.data?.error || 'Failed to log in';
      toast.error(message);
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupPayload) => {
      // Backend expects { name, email, password }
      const payload = { 
        name: data.name,
        email: data.email, 
        password: data.password,
        confirmPassword: data.confirmPassword
      };
      const response = await api.post('/auth/register', payload);
      return response.data;
    },
    onSuccess: (data) => {
      const userData = data.data?.user || data.user || data;
      const token = data.data?.token || data.token;
      const userToStore = token ? { ...userData, token } : userData;
      localStorage.setItem('user', JSON.stringify(userToStore));
      toast.success('Account created successfully!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || error.response?.data?.error || 'Failed to register';
      toast.error(message);
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: ForgotPasswordPayload) => {
      const response = await api.post('/auth/forgot-password', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Password reset instructions sent to your email!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to process request';
      toast.error(message);
    },
  });

  const logout = () => {
    localStorage.removeItem('user');
    toast.info('Logged out successfully');
  };

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isAuthenticated = !!user;

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    signup: signupMutation.mutateAsync,
    isSigningUp: signupMutation.isPending,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    isSendingReset: forgotPasswordMutation.isPending,
    logout,
  };
}
