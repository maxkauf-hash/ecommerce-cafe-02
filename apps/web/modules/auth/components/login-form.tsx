'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { signUpSchema, type SignUpInput } from '../src/validators/sign-up.schema';
import { authClient } from '@/modules/cores/lib/auth-client';
import { SignInInput, signInSchema } from '../src/validators/sign-in.schema';
import { AuthForm } from './auth-form';

export function LoginForm() {
  const router = useRouter();

  async function onSubmit(values: SignInInput) {
    const { error } = await authClient.signIn.email(values);

    if (error) {
      throw new Error(error.message ?? 'Something went wrong');
    }

    router.push('/');
    router.refresh();
  }

  return (
    <AuthForm
      schema={signInSchema}
      defaultValues={{ email: '', password: '', rememberMe: false }}
      onSubmit={onSubmit}
    >
      {({ form, isPending, serverError }) => (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="text-sm text-red-600">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...form.register('password')}
            />
            {form.formState.errors.password && (
              <p className="text-sm text-red-600">{form.formState.errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="remember" {...form.register('rememberMe')} />
            <label htmlFor="remember">Remember me</label>
          </div>

          {serverError && <p className="text-sm text-red-600">{serverError}</p>}

          <button type="submit" disabled={isPending}>
            {isPending ? 'Signing in...' : 'Sign in'}
          </button>
        </>
      )}
    </AuthForm>
  );
}
