import { ethers, Contract } from 'ethers';

// Token configuration
const TOKEN_CONFIG = {
  tokenAddress: process.env.NEXT_PUBLIC_TOKEN_ADDRESS || '',
  tokenABI: [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function balanceOf(address owner) view returns (uint256)',
    'function transfer(address to, uint256 amount) returns (bool)',
    'function approve(address spender, uint256 amount) returns (bool)',
    'function allowance(address owner, address spender) view returns (uint256)',
    'function totalSupply() view returns (uint256)',
    'event Transfer(address indexed from, address indexed to, uint256 value)',
    'event Approval(address indexed owner, address indexed spender, uint256 value)',
  ],
};

// Blockchain configuration
const BLOCKCHAIN_CONFIG = {
  network: 'testnet',
  chainId: 1,
  rpcUrl: process.env.NEXT_PUBLIC_BLOCKCHAIN_RPC_URL || 'https://rpc.example.com',
};

// Check if wallet is connected
export function isWalletConnected(): boolean {
  if (typeof window === 'undefined') return false;
  return !!window.ethereum;
}

// Get the current connected wallet address
export async function getWalletAddress(): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const accounts = await provider.listAccounts();
    return accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error('Error getting wallet address:', error);
    return null;
  }
}

// Connect to wallet (MetaMask or similar)
export async function connectWallet(): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) {
    alert('Please install MetaMask or another Web3 wallet');
    return null;
  }
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const accounts = await window.ethereum.request({ 
      method: 'eth_requestAccounts' 
    });
    return accounts[0] || null;
  } catch (error) {
    console.error('Error connecting wallet:', error);
    return null;
  }
}

// Sign a message for authentication
export async function signMessage(message: string): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const signature = await signer.signMessage(message);
    return signature;
  } catch (error) {
    console.error('Error signing message:', error);
    return null;
  }
}

// Create a transaction for post rewards
export interface TransactionData {
  to: string;
  amount: string;
  data?: string;
}

// Send a transaction (for reward distribution)
export async function sendTransaction(
  to: string, 
  amount: string, 
  tokenAddress?: string
): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) return null;
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    
    const tx = {
      to,
      value: ethers.utils.parseEther(amount),
    };
    
    const transaction = await signer.sendTransaction(tx);
    return transaction.hash;
  } catch (error) {
    console.error('Error sending transaction:', error);
    return null;
  }
}

// Get wallet balance
export async function getWalletBalance(address: string): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) return '0';
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(address);
    return ethers.utils.formatEther(balance);
  } catch (error) {
    console.error('Error getting balance:', error);
    return '0';
  }
}

// Verify a signature
export async function verifySignature(
  message: string, 
  signature: string, 
  address: string
): Promise<boolean> {
  try {
    const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('Error verifying signature:', error);
    return false;
  }
}

// Listen for account changes
export function onAccountChange(callback: (accounts: string[]) => void): void {
  if (typeof window === 'undefined' || !window.ethereum) return;
  
  window.ethereum.on('accountsChanged', callback);
}

// Listen for chain changes
export function onChainChange(callback: (chainId: string) => void): void {
  if (typeof window === 'undefined' || !window.ethereum) return;
  
  window.ethereum.on('chainChanged', callback);
}

// Disconnect wallet listener
export function removeAllListeners(): void {
  if (typeof window === 'undefined' || !window.ethereum) return;
  
  window.ethereum.removeAllListeners();
}

// ==================== TOKEN FUNCTIONS ====================

// Get token contract instance
function getTokenContract(): Contract | null {
  if (!TOKEN_CONFIG.tokenAddress) {
    console.error('Token address not configured');
    return null;
  }
  if (typeof window === 'undefined' || !window.ethereum) return null;
  
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  return new Contract(TOKEN_CONFIG.tokenAddress, TOKEN_CONFIG.tokenABI, provider);
}

// Get token name
export async function getTokenName(): Promise<string> {
  const contract = getTokenContract();
  if (!contract) return 'STEEM';
  try {
    return await contract.name();
  } catch {
    return 'STEEM';
  }
}

// Get token symbol
export async function getTokenSymbol(): Promise<string> {
  const contract = getTokenContract();
  if (!contract) return 'STEEM';
  try {
    return await contract.symbol();
  } catch {
    return 'STEEM';
  }
}

// Get token balance
export async function getTokenBalance(address: string): Promise<string> {
  const contract = getTokenContract();
  if (!contract) return '0';
  try {
    const balance = await contract.balanceOf(address);
    return ethers.utils.formatEther(balance);
  } catch (error) {
    console.error('Error getting token balance:', error);
    return '0';
  }
}

// Transfer tokens
export async function transferTokens(to: string, amount: string): Promise<string | null> {
  const contract = getTokenContract();
  if (!contract) return null;
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const tokenWithSigner = contract.connect(signer);
    
    const amountWei = ethers.utils.parseEther(amount);
    const tx = await tokenWithSigner.transfer(to, amountWei);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    console.error('Error transferring tokens:', error);
    return null;
  }
}

// Approve tokens for spending
export async function approveTokens(spender: string, amount: string): Promise<boolean> {
  const contract = getTokenContract();
  if (!contract) return false;
  
  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const tokenWithSigner = contract.connect(signer);
    
    const amountWei = ethers.utils.parseEther(amount);
    const tx = await tokenWithSigner.approve(spender, amountWei);
    await tx.wait();
    return true;
  } catch (error) {
    console.error('Error approving tokens:', error);
    return false;
  }
}

// Get token allowance
export async function getTokenAllowance(owner: string, spender: string): Promise<string> {
  const contract = getTokenContract();
  if (!contract) return '0';
  try {
    const allowance = await contract.allowance(owner, spender);
    return ethers.utils.formatEther(allowance);
  } catch (error) {
    console.error('Error getting allowance:', error);
    return '0';
  }
}

export { BLOCKCHAIN_CONFIG, TOKEN_CONFIG };