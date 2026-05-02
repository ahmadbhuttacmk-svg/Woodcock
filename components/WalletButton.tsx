'use client';

import { useState, useEffect } from 'react';
import { connectWallet, getWalletAddress, getWalletBalance, onAccountChange, onChainChange } from '@/lib/blockchain';

interface WalletButtonProps {
  onWalletConnected?: (address: string) => void;
}

export default function WalletButton({ onWalletConnected }: WalletButtonProps) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Check if wallet is already connected
    const checkWallet = async () => {
      const walletAddress = await getWalletAddress();
      if (walletAddress) {
        setAddress(walletAddress);
        const walletBalance = await getWalletBalance(walletAddress);
        setBalance(walletBalance);
        onWalletConnected?.(walletAddress);
      }
    };

    checkWallet();

    // Listen for account changes
    onAccountChange((accounts) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        getWalletBalance(accounts[0]).then(setBalance);
        onWalletConnected?.(accounts[0]);
      } else {
        setAddress(null);
        setBalance('0');
      }
    });

    // Listen for chain changes
    onChainChange(() => {
      window.location.reload();
    });
  }, [onWalletConnected]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const walletAddress = await connectWallet();
      if (walletAddress) {
        setAddress(walletAddress);
        const walletBalance = await getWalletBalance(walletAddress);
        setBalance(walletBalance);
        onWalletConnected?.(walletAddress);
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (address) {
    return (
      <div className="flex items-center gap-3">
        <div className="text-sm">
          <span className="text-gray-400">Balance: </span>
          <span className="font-semibold">{parseFloat(balance).toFixed(4)} ETH</span>
        </div>
        <div className="bg-green-900 text-green-300 px-3 py-1 rounded-full text-sm font-medium">
          {formatAddress(address)}
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
    >
      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
}