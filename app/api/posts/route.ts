import { NextRequest, NextResponse } from 'next/server';

import { getServerSession } from 'next-auth/next';

import { authOptions } from '../../../lib/auth';

import dbConnect from '../../../lib/mongodb';

import Post from '../../../models/Post';

export async function GET() {

  try {

    await dbConnect();

    const posts = await Post.find().populate('author', 'username').sort({ createdAt: -1 });

    return NextResponse.json(posts);

  } catch (error) {

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });

  }

}

export async function POST(request: NextRequest) {

  try {

    const session = await getServerSession(authOptions);

    if (!session) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    }

    const { title, content } = await request.json();

    if (!title || !content) {

      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    }

    await dbConnect();

    const post = new Post({ title, content, author: session.user.id });

    await post.save();

    return NextResponse.json(post, { status: 201 });

  } catch (error) {

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });

  }

}