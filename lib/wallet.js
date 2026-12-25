// Zero-dependency, zero-API-key multi-chain wallet portfolio scanner across 9 chains:
// Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Smart Chain, Avalanche, Solana, and TON.

export const EVM_CHAINS = {
  ethereum: {
    key: "ethereum", aliases: ["eth", "1"], id: 1, name: "Ethereum", native: "ETH", decimals: 18,
    rpcs: ["https://ethereum-rpc.publicnode.com", "https://eth.drpc.org"],
    pricePair: "ethereum/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    tokens: [
      { symbol: "USDC", address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", decimals: 6, usdFixed: 1 },
      { symbol: "USDT", address: "0xdac17f958d2ee523a2206206994597c13d831ec7", decimals: 6, usdFixed: 1 },
    ],
  },
  base: {
    key: "base", aliases: ["8453"], id: 8453, name: "Base", native: "ETH", decimals: 18,
    rpcs: ["https://mainnet.base.org", "https://base-rpc.publicnode.com"],
    pricePair: "ethereum/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    tokens: [{ symbol: "USDC", address: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", decimals: 6, usdFixed: 1 }],
  },
  arbitrum: {
    key: "arbitrum", aliases: ["arb", "42161"], id: 42161, name: "Arbitrum", native: "ETH", decimals: 18,
    rpcs: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com"],
    pricePair: "ethereum/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    tokens: [
      { symbol: "USDC", address: "0xaf88d065e77c8cc2239327c5edb3a432268e5831", decimals: 6, usdFixed: 1 },
      { symbol: "USDT", address: "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9", decimals: 6, usdFixed: 1 },
    ],
  },
  optimism: {
    key: "optimism", aliases: ["op", "10"], id: 10, name: "Optimism", native: "ETH", decimals: 18,
    rpcs: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com"],
    pricePair: "ethereum/0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    tokens: [{ symbol: "USDC", address: "0x0b2c639c533813f4aa9d7837caf62653d097ff85", decimals: 6, usdFixed: 1 }],
  },
  polygon: {
    key: "polygon", aliases: ["pol", "matic", "137"], id: 137, name: "Polygon", native: "POL", decimals: 18,
    rpcs: ["https://polygon-bor-rpc.publicnode.com", "https://polygon.drpc.org"],
    pricePair: "polygon/0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270",
    tokens: [{ symbol: "USDC", address: "0x3c499c542cef5e3811e1192ce70d8cc03d5c3359", decimals: 6, usdFixed: 1 }],
  },
  bsc: {
    key: "bsc", aliases: ["bnb", "56"], id: 56, name: "BNB Smart Chain", native: "BNB", decimals: 18,
    rpcs: ["https://bsc-dataseed.binance.org", "https://bsc-rpc.publicnode.com"],
    pricePair: "bsc/0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c",
    tokens: [
      { symbol: "USDT", address: "0x55d398326f99059ff775485246999027b3197955", decimals: 18, usdFixed: 1 },
      { symbol: "USDC", address: "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", decimals: 18, usdFixed: 1 },
    ],
  },
  avalanche: {
    key: "avalanche", aliases: ["avax", "43114"], id: 43114, name: "Avalanche", native: "AVAX", decimals: 18,
    rpcs: ["https://api.avax.network/ext/bc/C/rpc", "https://avalanche-c-chain-rpc.publicnode.com"],
    pricePair: "avalanche/0xb31f66aa3c1e785363f0875a1b74e27b85fd66c7",
    tokens: [{ symbol: "USDC", address: "0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e", decimals: 6, usdFixed: 1 }],
  },
};

export function detectAddressType(addr) {
  const s = String(addr || "").trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(s)) return "evm";
  if (/^(EQ|UQ|kQ|0Q)[A-Za-z0-9_-]{46}$/.test(s) || /^-?[0-9]+:[0-9a-fA-F]{64}$/.test(s)) return "ton";
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return "solana";
  return null;
}

export function resolveEvmChains(chainHint) {
  if (!chainHint || chainHint === "all") return Object.values(EVM_CHAINS);
  const k = String(chainHint).trim().toLowerCase();
  if (EVM_CHAINS[k]) return [EVM_CHAINS[k]];
  for (const c of Object.values(EVM_CHAINS)) if (c.aliases.includes(k)) return [c];
  throw new Error(`Unknown EVM chain "${chainHint}". Use all or one of: ${Object.keys(EVM_CHAINS).join(", ")}`);
}

/** Format BigInt token raw balance into a decimal Number cleanly. */
export function formatUnits(rawBig, decimals = 18) {
  const div = 10n ** BigInt(decimals);
  const whole = rawBig / div;
  const frac = (rawBig % div).toString().padStart(decimals, "0").slice(0, 6);
  return Number(`${whole}.${frac}`);
}

let seq = 0;
async function rpc(urls, method, params, { timeout = 8000, fetchImpl = globalThis.fetch } = {}) {
  let last;
  for (const url of urls) {
    try {
      const r = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json", "user-agent": "blixtrade-wallet-tracker" },
        body: JSON.stringify({ jsonrpc: "2.0", id: ++seq, method, params }),
        signal: AbortSignal.timeout(timeout),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (j.error) throw new Error(j.error.message || `RPC ${j.error.code}`);
      return j.result;
    } catch (e) { last = e; }
  }
  throw last || new Error("RPC failed");
}

const priceCache = new Map();
async function dexPrice(pairPath, { fetchImpl = globalThis.fetch } = {}) {
  if (priceCache.has(pairPath)) return priceCache.get(pairPath);
  try {
    const r = await fetchImpl(`https://api.dexscreener.com/tokens/v1/${pairPath}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const pairs = await r.json();
    const top = (Array.isArray(pairs) ? pairs : []).sort((a, b) => (Number(b.liquidity?.usd) || 0) - (Number(a.liquidity?.usd) || 0))[0];
    const p = Number(top?.priceUsd);
    if (Number.isFinite(p) && p > 0) { priceCache.set(pairPath, p); return p; }
  } catch {}
  return null;
}

/** Pure summary aggregator from raw holdings rows. */
export function summarizePortfolio(address, addressType, holdings, unavailable = []) {
  const clean = holdings
    .filter((h) => h.amount > 0)
    .map((h) => ({
      ...h,
      amount: Number(h.amount.toFixed(h.amount < 1 ? 6 : 4)),
      usdValue: h.usdValue != null ? Number(h.usdValue.toFixed(2)) : null,
    }))
    .sort((a, b) => (b.usdValue ?? -1) - (a.usdValue ?? -1));
  const totalUsd = Number(clean.reduce((s, h) => s + (h.usdValue || 0), 0).toFixed(2));
  return { address, addressType, totalUsd, holdingsCount: clean.length, holdings: clean, unavailable };
}

/** Inspect wallet portfolio across Ethereum/L2s (7 chains in parallel), Solana, or TON. */
export async function getPortfolio(address, { chain = "all", fetchImpl = globalThis.fetch } = {}) {
  const addr = String(address || "").trim();
  const type = detectAddressType(addr);
  if (!type) throw new Error(`Unrecognized wallet address "${address}". Expected EVM 0x…, Solana base58, or TON EQ… address.`);

  const holdings = [];
  const unavailable = [];

  if (type === "evm") {
    const chains = resolveEvmChains(chain);
    const padded = addr.toLowerCase().slice(2).padStart(64, "0");
    await Promise.all(chains.map(async (ch) => {
      try {
        const [balHex, nativePx, ...tokHexes] = await Promise.all([
          rpc(ch.rpcs, "eth_getBalance", [addr, "latest"], { fetchImpl }),
          dexPrice(ch.pricePair, { fetchImpl }),
          ...ch.tokens.map((t) => rpc(ch.rpcs, "eth_call", [{ to: t.address, data: `0x70a08231${padded}` }, "latest"], { fetchImpl }).catch(() => null)),
        ]);
        const natAmt = formatUnits(BigInt(balHex || "0x0"), ch.decimals);
        if (natAmt > 0) {
          holdings.push({ chain: ch.key, chainName: ch.name, symbol: ch.native, amount: natAmt, priceUsd: nativePx, usdValue: nativePx != null ? natAmt * nativePx : null });
        }
        ch.tokens.forEach((t, i) => {
          const hex = tokHexes[i];
          if (!hex || hex === "0x" || hex.length < 66) return;
          const amt = formatUnits(BigInt(hex.slice(0, 66)), t.decimals);
          if (amt > 0.0001) {
            holdings.push({ chain: ch.key, chainName: ch.name, symbol: t.symbol, address: t.address, amount: amt, priceUsd: t.usdFixed, usdValue: amt * t.usdFixed });
          }
        });
      } catch {
        unavailable.push(ch.name);
      }
    }));
    return summarizePortfolio(addr.toLowerCase(), type, holdings, unavailable);
  }

  if (type === "solana") {
    const rpcUrls = [process.env.SOLANA_RPC_URL, "https://api.mainnet-beta.solana.com"].filter(Boolean);
    const [balR, tokR, solPx] = await Promise.all([
      rpc(rpcUrls, "getBalance", [addr], { fetchImpl }).catch(() => null),
      rpc(rpcUrls, "getTokenAccountsByOwner", [addr, { programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" }, { encoding: "jsonParsed" }], { fetchImpl }).catch(() => null),
      dexPrice("solana/So11111111111111111111111111111111111111112", { fetchImpl }),
    ]);
    if (balR?.value != null) {
      const solAmt = Number(balR.value) / 1e9;
      if (solAmt > 0) holdings.push({ chain: "solana", chainName: "Solana", symbol: "SOL", amount: solAmt, priceUsd: solPx, usdValue: solPx != null ? solAmt * solPx : null });
    } else unavailable.push("Solana RPC");
    const accts = (tokR?.value || []).map((a) => a.account?.data?.parsed?.info).filter((i) => i && Number(i.tokenAmount?.uiAmount) > 0).slice(0, 25);
    if (accts.length) {
      const mints = accts.map((a) => a.mint);
      const r = await fetchImpl(`https://api.dexscreener.com/tokens/v1/solana/${mints.join(",")}`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
      const pairs = r && r.ok ? await r.json() : [];
      const best = new Map();
      for (const p of (Array.isArray(pairs) ? pairs : [])) {
        const m = p.baseToken?.address;
        if (!m) continue;
        if (!best.has(m) || (Number(p.liquidity?.usd) || 0) > (Number(best.get(m).liquidity?.usd) || 0)) best.set(m, p);
      }
      for (const a of accts) {
        const p = best.get(a.mint);
        const amt = Number(a.tokenAmount.uiAmount);
        const priceUsd = p?.priceUsd ? Number(p.priceUsd) : null;
        holdings.push({ chain: "solana", chainName: "Solana", symbol: p?.baseToken?.symbol || a.mint.slice(0, 6), address: a.mint, amount: amt, priceUsd, usdValue: priceUsd != null ? amt * priceUsd : null });
      }
    }
    return summarizePortfolio(addr, type, holdings, unavailable);
  }

  // TON
  const [accR, jetR, tonPx] = await Promise.all([
    fetchImpl(`https://tonapi.io/v2/accounts/${encodeURIComponent(addr)}`, { signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetchImpl(`https://tonapi.io/v2/accounts/${encodeURIComponent(addr)}/jettons?currencies=usd`, { signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    dexPrice("ton/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c", { fetchImpl }),
  ]);
  if (accR?.balance != null) {
    const tonAmt = Number(accR.balance) / 1e9;
    if (tonAmt > 0) holdings.push({ chain: "ton", chainName: "TON", symbol: "TON", amount: tonAmt, priceUsd: tonPx, usdValue: tonPx != null ? tonAmt * tonPx : null });
  } else unavailable.push("TonAPI");
  for (const b of (jetR?.balances || []).slice(0, 25)) {
    const dec = Number(b.jetton?.decimals ?? 9);
    const amt = formatUnits(BigInt(b.balance || "0"), dec);
    const pUsd = b.price?.prices?.USD != null ? Number(b.price.prices.USD) : null;
    if (amt > 0) holdings.push({ chain: "ton", chainName: "TON", symbol: b.jetton?.symbol || "?", address: b.jetton?.address, amount: amt, priceUsd: pUsd, usdValue: pUsd != null ? amt * pUsd : null });
  }
  return summarizePortfolio(addr, type, holdings, unavailable);
}
