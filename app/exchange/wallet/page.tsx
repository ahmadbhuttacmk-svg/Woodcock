"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";

export default function WalletPage() {
  const { address, isConnected } = useAccount();
  const [balance, setBalance] = useState<string>("0");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");

  const { data: hash, writeContract, isPending: isWritePending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ 
    hash: hash as `0x${string}` | undefined 
  });

  useEffect(() => {
    if (isSuccess) {
      setTxHash(hash as string);
      setIsLoading(false);
    }
  }, [isSuccess, hash]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !amount) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setIsLoading(true);

    try {
      writeContract({
        address: process.env.NEXT_PUBLIC_TOKEN_ADDRESS as `0x${string}`,
        abi: [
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
        ],
        functionName: "transfer",
        args: [recipient as `0x${string}`, parseEther(amount)]
      });
    } catch (err) {
      setError("Transfer failed");
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Token Wallet</h1>
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">Please connect your wallet to view your balance and transfer tokens.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Token Wallet</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Your Balance</h2>
          <div className="text-4xl font-bold text-green-400">{balance} WOOD</div>
          <p className="text-gray-400 mt-2">Address: {address}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Transfer Tokens</h2>
          <form onSubmit={handleTransfer}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Recipient Address</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                placeholder="0x..."
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Amount (WOOD)</label>
              <input
                type="number"
                step="0.000000000000000001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-green-500"
                placeholder="0.0"
              />
            </div>
            {error && <p className="text-red-400 mb-4">{error}</p>}
            {txHash && (
              <p className="text-green-400 mb-4">Transfer successful! Tx: {txHash.slice(0, 10)}...</p>
            )}
            <button
              type="submit"
              disabled={isLoading || isWritePending}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg px-4 py-2 font-semibold"
            >
              {isLoading || isWritePending ? "Processing..." : "Transfer"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}