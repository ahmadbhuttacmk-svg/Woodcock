"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { parseEther, formatEther } from "viem";

const WOOD_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS as `0x${string}`;
const WETH_ADDRESS = "0x7b79995e5f793A07Bc00c21412e50ecae098E7f9"; // Sepolia WETH (testnet)

// ERC20 ABI for reading balances
const ERC20_ABI = [
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { name: "amount", type: "uint256" }
    ],
    name: "deposit",
    outputs: [],
    stateMutability: "payable",
    type: "function"
  },
  {
    inputs: [
      { name: "amount", type: "uint256" }
    ],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;

export default function SwapPage() {
  const { address, isConnected } = useAccount();
  const [fromToken, setFromToken] = useState<"WOOD" | "ETH">("WOOD");
  const [toToken, setToToken] = useState<"WOOD" | "ETH">("ETH");
  const [fromAmount, setFromAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const { data: hash, writeContract } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ 
    hash: hash as `0x${string}` | undefined 
  });

  // Read WOOD balance
  const { data: woodBalance } = useReadContract({
    address: WOOD_TOKEN_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  // Read WETH balance
  const { data: wethBalance } = useReadContract({
    address: WETH_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address }
  });

  useEffect(() => {
    if (isSuccess && hash) {
      setTxHash(hash);
      setIsLoading(false);
      setStatus("Swap completed successfully!");
    }
  }, [isSuccess, hash]);

  const handleSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    setError("");
    setStatus("Processing swap...");
    setIsLoading(true);

    try {
      if (fromToken === "WOOD" && toToken === "ETH") {
        // Swap WOOD for ETH - first transfer WOOD to contract, then withdraw ETH
        writeContract({
          address: WOOD_TOKEN_ADDRESS,
          abi: ERC20_ABI,
          functionName: "transfer",
          args: [address as `0x${string}`, parseEther(fromAmount)]
        });
      } else if (fromToken === "ETH" && toToken === "WOOD") {
        // Deposit ETH to get WETH, then swap for WOOD
        writeContract({
          address: WETH_ADDRESS,
          abi: ERC20_ABI,
          functionName: "deposit",
          value: parseEther(fromAmount)
        });
      }
    } catch (err) {
      setError("Swap failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleSwapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Token Swap</h1>
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">Please connect your wallet to swap tokens.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Token Swap</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Your Balances</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700 rounded-lg p-4">
              <p className="text-gray-400 text-sm">WOOD</p>
              <p className="text-2xl font-bold text-green-400">
                {woodBalance ? formatEther(woodBalance) : "0"} 
              </p>
            </div>
            <div className="bg-gray-700 rounded-lg p-4">
              <p className="text-gray-400 text-sm">ETH/WETH</p>
              <p className="text-2xl font-bold text-blue-400">
                {wethBalance ? formatEther(wethBalance) : "0"}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Swap Tokens</h2>
          <form onSubmit={handleSwap}>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">From</label>
                <select
                  value={fromToken}
                  onChange={(e) => setFromToken(e.target.value as "WOOD" | "ETH")}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                >
                  <option value="WOOD">WOOD</option>
                  <option value="ETH">ETH</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleSwapTokens}
                className="mt-6 bg-gray-700 hover:bg-gray-600 rounded-full p-2"
              >
                ⇄
              </button>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">To</label>
                <select
                  value={toToken}
                  onChange={(e) => setToToken(e.target.value as "WOOD" | "ETH")}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                >
                  <option value="ETH">ETH</option>
                  <option value="WOOD">WOOD</option>
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Amount</label>
              <input
                type="number"
                step="0.000000000000000001"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                placeholder="0.0"
              />
            </div>
            {error && <p className="text-red-400 mb-4">{error}</p>}
            {status && <p className="text-green-400 mb-4">{status}</p>}
            {txHash && (
              <p className="text-blue-400 mb-4 text-sm">
                Transaction: {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </p>
            )}
            <button
              type="submit"
              disabled={isLoading || !fromAmount}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg px-4 py-2 font-semibold"
            >
              {isLoading ? "Swapping..." : "Swap"}
            </button>
          </form>
        </div>

        <div className="mt-6 bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-2">How it works</h3>
          <ul className="text-gray-400 text-sm space-y-2">
            <li>• Swap WOOD tokens for ETH directly</li>
            <li>• Swap ETH for WOOD tokens</li>
            <li>• All swaps happen on-chain for transparency</li>
            <li>• Use Sepolia testnet for testing</li>
          </ul>
        </div>
      </div>
    </div>
  );
}