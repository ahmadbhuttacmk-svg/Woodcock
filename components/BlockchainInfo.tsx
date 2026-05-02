'use client';

interface BlockchainInfoProps {
  rewardAmount?: string;
  isVerified?: boolean;
  walletAddress?: string;
}

export default function BlockchainInfo({ 
  rewardAmount = '0', 
  isVerified = false,
  walletAddress 
}: BlockchainInfoProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {isVerified && (
        <span className="flex items-center gap-1 text-green-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Verified
        </span>
      )}
      {parseFloat(rewardAmount) > 0 && (
        <span className="text-purple-600 font-medium">
          {rewardAmount} ETH
        </span>
      )}
      {walletAddress && (
        <span className="text-gray-400 text-xs">
          {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
        </span>
      )}
    </div>
  );
}