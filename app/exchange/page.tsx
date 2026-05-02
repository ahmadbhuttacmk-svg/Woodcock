import Link from "next/link";

export default function ExchangePage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Exchange</h1>
        <p className="text-gray-400 mb-8">
          Manage your WOOD tokens, swap with other assets, and trade content on the Woodcock platform.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/exchange/wallet" className="block">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors cursor-pointer h-full">
              <div className="text-4xl mb-4">💰</div>
              <h2 className="text-xl font-semibold mb-2">Wallet</h2>
              <p className="text-gray-400 text-sm">
                View your WOOD token balance and transfer tokens to other addresses.
              </p>
            </div>
          </Link>

          <Link href="/exchange/swap" className="block">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors cursor-pointer h-full">
              <div className="text-4xl mb-4">🔄</div>
              <h2 className="text-xl font-semibold mb-2">Swap</h2>
              <p className="text-gray-400 text-sm">
                Swap WOOD tokens for ETH or other tokens on the blockchain.
              </p>
            </div>
          </Link>

          <Link href="/exchange/marketplace" className="block">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors cursor-pointer h-full">
              <div className="text-4xl mb-4">🛒</div>
              <h2 className="text-xl font-semibold mb-2">Marketplace</h2>
              <p className="text-gray-400 text-sm">
                Buy premium content from creators or tip them with WOOD tokens.
              </p>
            </div>
          </Link>
        </div>

        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-2">Quick Stats</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-400">WOOD</p>
              <p className="text-gray-400 text-sm">Platform Token</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-400">1B</p>
              <p className="text-gray-400 text-sm">Max Supply</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-400">18</p>
              <p className="text-gray-400 text-sm">Decimals</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}