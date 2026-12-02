'use client';

import Image from 'next/image';
import { authClient } from '../../lib/auth-client';

export function Header() {
  const { data: session } = authClient.useSession();

  return (
    <header className="w-full max-w-360 mx-auto flex items-center justify-between h-24 px-20 gap-12">
      <div className="flex flex-col justify-center items-center">
        <Image src="/logo.svg" alt="Logo" width={114} height={49.5} />
      </div>
      <nav className="px-6">
        <ul className="flex items-center gap-4 font-lexend">
          <li>Nos Cafés</li>
          <li>Origines</li>
          <li>Abonnements</li>
          <li>Notre engagement</li>
        </ul>
      </nav>
      <div>
        <Image src="/search-form.png" alt="Search" width={328} height={37} />
      </div>
      {session ? (
        <div className="flex items-center gap-4">{session.user.role}</div>
      ) : (
        <div className="flex items-center gap-4">
          <Image src="/user.svg" alt="User" width={20} height={20} />
          <Image src="/cart.svg" alt="Cart" width={20} height={20} />
        </div>
      )}
    </header>
  );
}
