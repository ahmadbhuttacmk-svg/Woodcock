'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import BlockchainInfo from './BlockchainInfo';

interface Post {
  _id: string;
  title: string;
  content: string;
  author: { username: string };
  upvotes: number;
  downvotes: number;
  createdAt: string;
  rewardAmount?: string;
  isVerified?: boolean;
  walletAddress?: string;
}

export default function PostItem({ post }: { post: Post }) {
  const { data: session } = useSession();
  const [votes, setVotes] = useState({ upvotes: post.upvotes, downvotes: post.downvotes });

  const handleVote = async (type: 'upvote' | 'downvote') => {
    if (!session) return;

    const res = await fetch(`/api/posts/${post._id}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    });

    if (res.ok) {
      const data = await res.json();
      setVotes(data);
    }
  };

  return (
    <div className="border p-4 mb-4 bg-white rounded shadow">
      <h2 className="text-xl font-bold">{post.title}</h2>
      <p className="text-gray-600">By {post.author.username}</p>
      <p className="mt-2">{post.content}</p>
      <div className="flex items-center mt-4">
        <button onClick={() => handleVote('upvote')} className="mr-4 bg-green-500 text-white px-3 py-1 rounded">👍 {votes.upvotes}</button>
        <button onClick={() => handleVote('downvote')} className="bg-red-500 text-white px-3 py-1 rounded">👎 {votes.downvotes}</button>
        <div className="ml-auto">
          <BlockchainInfo 
            rewardAmount={post.rewardAmount}
            isVerified={post.isVerified}
            walletAddress={post.walletAddress}
          />
        </div>
      </div>
    </div>
  );
}