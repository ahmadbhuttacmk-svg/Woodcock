import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Post from '@/models/Post';
import User from '@/models/User';

export async function POST(request: Request) {
  try {
    const { postId, userId } = await request.json();
    
    await connectToDatabase();
    
    // Get the post and author
    const post = await Post.findById(postId).populate('author');
    
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }
    
    const author = post.author;
    
    // Calculate reward based on votes
    const totalVotes = post.upvotes + post.downvotes;
    const rewardAmount = (totalVotes * 0.01).toString(); // Example reward calculation
    
    // Update post with blockchain transaction info
    post.rewardAmount = rewardAmount;
    post.isVerified = true;
    await post.save();
    
    // Update author's total earnings
    if (author.walletAddress) {
      await User.findByIdAndUpdate(author._id, {
        $inc: { totalEarnings: parseFloat(rewardAmount) }
      });
    }
    
    return NextResponse.json({
      success: true,
      rewardAmount,
      postId: post._id,
    });
  } catch (error) {
    console.error('Error distributing reward:', error);
    return NextResponse.json(
      { error: 'Failed to distribute reward' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID required' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const post = await Post.findById(postId);
    
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      rewardAmount: post.rewardAmount,
      blockchainTxHash: post.blockchainTxHash,
      isVerified: post.isVerified,
    });
  } catch (error) {
    console.error('Error fetching reward:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reward' },
      { status: 500 }
    );
  }
}