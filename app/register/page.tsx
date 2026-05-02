'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

export default function Register() {

  const [username, setUsername] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    const res = await fetch('/api/register', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ username, email, password }),

    });

    if (res.ok) {

      router.push('/login');

    } else {

      alert('Registration failed');

    }

  };

  return (

    <div className="min-h-screen flex items-center justify-center">

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">

        <h1 className="text-2xl mb-4">Register</h1>

        <input

          type="text"

          placeholder="Username"

          value={username}

          onChange={(e) => setUsername(e.target.value)}

          className="w-full p-2 mb-4 border"

          required

        />

        <input

          type="email"

          placeholder="Email"

          value={email}

          onChange={(e) => setEmail(e.target.value)}

          className="w-full p-2 mb-4 border"

          required

        />

        <input

          type="password"

          placeholder="Password"

          value={password}

          onChange={(e) => setPassword(e.target.value)}

          className="w-full p-2 mb-4 border"

          required

        />

        <button type="submit" className="w-full bg-blue-500 text-white p-2">Register</button>

        <p className="mt-4">Already have an account? <a href="/login" className="text-blue-500">Login</a></p>

      </form>

    </div>

  );

}