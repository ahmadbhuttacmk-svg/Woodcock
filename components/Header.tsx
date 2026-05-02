'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import WalletButton from './WalletButton';

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-blue-500 text-white p-4">
      <div className="max-w-2xl mx-auto flex justify-between items-center">
        <h1>Woodcock</h1>
        <div className="flex items-center gap-4">
          <WalletButton />
          <Link href="/exchange">Exchange</Link>
          {session ? (
            <>
              <Link href="/create-post">Create Post</Link>
              <span>Welcome, {session.user?.name}</span>
              <button onClick={() => signOut()}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}