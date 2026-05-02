'use client';

import { useEffect, useState } from 'react';

import PostItem from './PostItem';

interface Post {

  _id: string;

  title: string;

  content: string;

  author: { username: string };

  upvotes: number;

  downvotes: number;

  createdAt: string;

}

export default function PostList() {

  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {

    fetch('/api/posts')

      .then(res => res.json())

      .then(setPosts);

  }, []);

  return (

    <div className="max-w-2xl mx-auto p-4">

      {posts.map(post => <PostItem key={post._id} post={post} />)}

    </div>

  );

}