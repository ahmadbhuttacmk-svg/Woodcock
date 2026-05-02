"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { parseEther, formatEther } from "viem";

const WOOD_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS as `0x${string}`;

// Simple marketplace ABI
const MARKETPLACE_ABI = [
  {
    inputs: [
      { name: "postId", type: "uint256" },
      { name: "price", type: "uint256" }
    ],
    name: "listPost",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { name: "postId", type: "uint256" }
    ],
    name: "buyPost",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { name: "postId", type: "uint256" }
    ],
    name: "delistPost",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;

interface ListedPost {
  id: string;
  title: string;
  author: string;
  price: string;
  description: string;
}

export default function MarketplacePage() {
  const { address, isConnected } = useAccount();
  const [posts, setPosts] = useState<ListedPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<ListedPost | null>(null);
  const [tipAmount, setTipAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: hash, writeContract } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ 
    hash: hash as `0x${string}` | undefined 
  });

  // Mock data for listed posts
  useEffect(() => {
    setPosts([
      {
        id: "1",
        title: "Getting Started with Web3",
        author: "0x1234...5678",
        price: "10",
        description: "A comprehensive guide to building on Web3 platforms."
      },
      {
        id: "2",
        title: "DeFi Strategies for 2024",
        author: "0xabcd...efgh",
        price: "25",
        description: "Learn the best DeFi strategies to maximize your returns."
      },
      {
        id: "3",
        title: "NFT Collection Guide",
        author: "0x9876...5432",
        price: "15",
        description: "How to build and manage a profitable NFT collection."
      }
    ]);
  }, []);

  const handleBuy = async (post: ListedPost) => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      writeContract({
        address: WOOD_TOKEN_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: "transfer",
        args: [post.author as `0x${string}`, parseEther(post.price)]
      });
      setSuccess(`Successfully purchased "${post.title}"!`);
    } catch (err) {
      setError("Purchase failed. Please try again.");
    }
    setIsLoading(false);
  };

  const handleTip = async (post: ListedPost) => {
    if (!tipAmount || parseFloat(tipAmount) <= 0) {
      setError("Please enter a valid tip amount");
      return;
    }
    setError("");
    setIsLoading(true);

    try {
      writeContract({
        address: WOOD_TOKEN_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: "transfer",
        args: [post.author as `0x${string}`, parseEther(tipAmount)]
      });
      setSuccess(`Tip of ${tipAmount} WOOD sent to ${post.author}!`);
    } catch (err) {
      setError("Tip failed. Please try again.");
    }
    setIsLoading(false);
    setTipAmount("");
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Content Marketplace</h1>
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">Please connect your wallet to buy content or tip creators.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Content Marketplace</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Featured Content</h2>
          <p className="text-gray-400">Purchase premium posts or tip creators directly with WOOD tokens.</p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-900/50 border border-green-500 rounded-lg p-4 mb-6">
            <p className="text-green-400">{success}</p>
          </div>
        )}

        <div className="grid gap-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold">{post.title}</h3>
                  <p className="text-gray-400 text-sm">by {post.author}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-400">{post.price} WOOD</p>
                </div>
              </div>
              <p className="text-gray-300 mb-4">{post.description}</p>
              <div className="flex gap-4">
                <button
                  onClick={() => handleBuy(post)}
                  disabled={isLoading}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg px-4 py-2 font-semibold"
                >
                  Buy Now
                </button>
                <div className="flex-1 flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={tipAmount}
                    onChange={(e) => setTipAmount(e.target.value)}
                    placeholder="Tip amount..."
                    className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                  />
                  <button
                    onClick={() => handleTip(post)}
                    disabled={isLoading || !tipAmount}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg px-4 py-2 font-semibold"
                  >
                    Tip Creator
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-2">How it works</h3>
          <ul className="text-gray-400 text-sm space-y-2">
            <li>• <strong>Buy</strong> - Purchase premium content from creators</li>
            <li>• <strong>Tip</strong> - Support your favorite creators with WOOD tokens</li>
            <li>• <strong>Earn</strong> - Create content and earn from the community</li>
            <li>• All transactions are on-chain and transparent</li>
          </ul>
        </div>
      </div>
    </div>
  );
}