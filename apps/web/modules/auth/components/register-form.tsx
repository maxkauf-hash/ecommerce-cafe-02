'use client';

import { useRouter } from 'next/navigation';
import { signUpSchema, type SignUpInput } from '../src/validators/sign-up.schema';
import { authClient } from '@/modules/cores/lib/auth-client';
import { AuthForm } from './auth-form';

export function RegisterForm() {
  const router = useRouter();

  async function onSubmit(values: SignUpInput) {
    const { error } = await authClient.signUp.email(values);

    if (error) {
      throw new Error(error.message ?? 'Something went wrong');
    }

    router.push('/login');
    router.refresh();
  }

  return (
    <AuthForm
      schema={signUpSchema}
      defaultValues={{ name: '', email: '', password: '' }}
      onSubmit={onSubmit}
    >
      {({ form, isPending, serverError }) => (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="name">Name</label>
            <input id="name" type="text" autoComplete="name" {...form.register('name')} />
            {form.formState.errors.name && (
              <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>
            )}
          </div>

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

          {serverError && <p className="text-sm text-red-600">{serverError}</p>}

          <button type="submit" disabled={isPending}>
            {isPending ? 'Signing in...' : 'Sign in'}
          </button>
        </>
      )}
    </AuthForm>
  );
}
