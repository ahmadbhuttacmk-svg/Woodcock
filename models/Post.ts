import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({

  title: { type: String, required: true },

  content: { type: String, required: true },

  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  upvotes: { type: Number, default: 0 },

  downvotes: { type: Number, default: 0 },

  createdAt: { type: Date, default: Date.now },

  // Blockchain-related fields
  blockchainTxHash: { type: String, default: null },
  walletAddress: { type: String, default: null },
  rewardAmount: { type: String, default: '0' },
  isVerified: { type: Boolean, default: false },

});

export default mongoose.models.Post || mongoose.model('Post', PostSchema);