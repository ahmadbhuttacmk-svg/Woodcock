import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({

  username: { type: String, required: true, unique: true },

  email: { type: String, required: true, unique: true },

  password: { type: String, required: true },

  createdAt: { type: Date, default: Date.now },

  // Blockchain wallet address
  walletAddress: { type: String, default: null },

  // Total earnings from blockchain rewards
  totalEarnings: { type: String, default: '0' },

});

export default mongoose.models.User || mongoose.model('User', UserSchema);