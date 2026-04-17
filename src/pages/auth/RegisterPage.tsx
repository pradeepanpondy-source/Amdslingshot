import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '../../lib/validators';
import { signUp, signInWithGoogle } from '../../api/auth';
import { useCartStore } from '../../context/CartContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { loadCart } = useCartStore();
  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterInput) {
    setError('');
    try {
      const user = await signUp(data.email, data.password, data.displayName);
      await loadCart(user.uid);
      navigate('/');
    } catch (e: unknown) {
      const msg = (e as { code?: string }).code;
      setError(msg === 'auth/email-already-in-use' ? 'Email already in use.' : 'Registration failed. Please try again.');
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setError('');
    try {
      const user = await signInWithGoogle();
      await loadCart(user.uid);
      navigate('/');
    } catch {
      setError('Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gray-50 px-4 py-10 page-enter">
      <div className="w-full max-w-md card p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
          <p className="mt-1 text-sm text-gray-500">Join ShopSphere today</p>
        </div>

        <Button type="button" variant="secondary" className="w-full mb-4" loading={googleLoading} onClick={handleGoogle} aria-label="Sign up with Google">
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </Button>

        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
          <div className="relative text-center"><span className="bg-white px-3 text-xs text-gray-400">or register with email</span></div>
        </div>

        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input label="Full Name" required placeholder="John Doe" {...register('displayName')} error={errors.displayName?.message} />
          <Input label="Email" type="email" required placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <Input label="Password" type="password" required placeholder="Min 8 chars, 1 uppercase, 1 number" {...register('password')} error={errors.password?.message} />
          <Input label="Confirm Password" type="password" required placeholder="Repeat password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
          <Button type="submit" className="w-full" loading={isSubmitting}>Create Account</Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
