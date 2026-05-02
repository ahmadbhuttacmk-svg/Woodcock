'use client';

import { useState } from 'react';

import { useSession } from 'next-auth/react';

import { useRouter } from 'next/navigation';

export default function CreatePost() {

  const { data: session } = useSession();

  const [title, setTitle] = useState('');

  const [content, setContent] = useState('');

  const router = useRouter();

  if (!session) {

    router.push('/login');

    return null;

  }

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    const res = await fetch('/api/posts', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ title, content }),

    });

    if (res.ok) {

      router.push('/');

    } else {

      alert('Failed to create post');

    }

  };

  return (

    <div className="min-h-screen flex items-center justify-center">

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-md">

        <h1 className="text-2xl mb-4">Create Post</h1>

        <input

          type="text"

          placeholder="Title"

          value={title}

          onChange={(e) => setTitle(e.target.value)}

          className="w-full p-2 mb-4 border"

          required

        />

        <textarea

          placeholder="Content"

          value={content}

          onChange={(e) => setContent(e.target.value)}

          className="w-full p-2 mb-4 border"

          rows={5}

          required

        />

        <button type="submit" className="w-full bg-blue-500 text-white p-2">Create Post</button>

      </form>

    </div>

  );

}