import { NextRequest, NextResponse } from 'next/server';

import { getServerSession } from 'next-auth/next';

import { authOptions } from '../../../../../lib/auth';

import dbConnect from '../../../../../lib/mongodb';

import Post from '../../../../../models/Post';

import Vote from '../../../../../models/Vote';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {

  try {

    const session = await getServerSession(authOptions);

    if (!session) {

      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    }

    const { type } = await request.json(); // 'upvote' or 'downvote'

    if (!['upvote', 'downvote'].includes(type)) {

      return NextResponse.json({ error: 'Invalid vote type' }, { status: 400 });

    }

    await dbConnect();

    const post = await Post.findById(params.id);

    if (!post) {

      return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    }

    const existingVote = await Vote.findOne({ user: session.user.id, post: params.id });

    if (existingVote) {

      if (existingVote.type === type) {

        // Remove vote

        await Vote.deleteOne({ _id: existingVote._id });

        if (type === 'upvote') {

          post.upvotes -= 1;

        } else {

          post.downvotes -= 1;

        }

      } else {

        // Change vote

        existingVote.type = type;

        await existingVote.save();

        if (type === 'upvote') {

          post.upvotes += 1;

          post.downvotes -= 1;

        } else {

          post.downvotes += 1;

          post.upvotes -= 1;

        }

      }

    } else {

      // New vote

      const vote = new Vote({ user: session.user.id, post: params.id, type });

      await vote.save();

      if (type === 'upvote') {

        post.upvotes += 1;

      } else {

        post.downvotes += 1;

      }

    }

    await post.save();

    return NextResponse.json({ upvotes: post.upvotes, downvotes: post.downvotes });

  } catch (error) {

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });

  }

}