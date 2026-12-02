import type { SignInInput } from '../validators/sign-in.schema';
import type { SignUpInput } from '../validators/sign-up.schema';
import { signIn, signUp } from '@/modules/cores/lib/auth-client';

export class AuthService {
  public async signIn(input: SignInInput) {
    const { data, error } = await signIn.email(input, {
      fetchOptions: { headers: { Origin: 'http://localhost:3000' } },
      onSuccess: () => {
        // Redirect to dashboard or home
      },
      onError: (ctx) => {
        // Handle error
      },
    });

    return { data, error };
  }

  public async signUp(input: SignUpInput) {
    const { data, error } = await signUp.email(input, {
      fetchOptions: { headers: { Origin: 'http://localhost:3000' } },
      onSuccess: () => {
        // Redirect to dashboard or home
      },
      onError: (ctx) => {
        // Handle error
      },
    });

    return { data, error };
  }
  signOut(): void {}
  getSession(): void {}
  getUser(): void {}
  updateUser(): void {}
  changeEmail(): void {}
  changePassword(): void {}
  requestPasswordReset(): void {}
  resetPassword(): void {}
  verifyEmail(): void {}
  sendVerificationEmail(): void {}
  signInWithSocial(): void {}
  listSessions(): void {}
  revokeSession(): void {}
  revokeOtherSessions(): void {}
  deleteUser(): void {}
}
