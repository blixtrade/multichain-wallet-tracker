<p align="center">
  <img src="assets/hero.png" alt="Multi-Chain Wallet Tracker — 9 Chains Parallel Portfolio Scanner" width="100%">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/ethereum.png" alt="ethereum" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/base.png" alt="base" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/arbitrum.png" alt="arbitrum" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/optimism.png" alt="optimism" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/polygon.png" alt="polygon" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/bnb.png" alt="bnb" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/avalanche.png" alt="avalanche" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/solana.png" alt="solana" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/ton.png" alt="ton" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/claude.svg" alt="claude" height="26">&nbsp;&nbsp;<img src="https://raw.githubusercontent.com/blixtrade/.github/main/assets/icons/cursor.svg" alt="cursor" height="26">
</p>

<p align="center">
  <a href="https://github.com/blixtrade/multichain-wallet-tracker/stargazers"><img src="https://img.shields.io/github/stars/blixtrade/multichain-wallet-tracker?style=for-the-badge&logo=github&color=38bdf8&labelColor=0b101b" alt="GitHub stars"></a>
  <a href="https://github.com/blixtrade/multichain-wallet-tracker/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/blixtrade/multichain-wallet-tracker/test.yml?style=for-the-badge&logo=githubactions&logoColor=white&label=CI&labelColor=0b101b" alt="CI"></a>
  <img src="https://img.shields.io/badge/Dependencies-0-14f195?style=for-the-badge&logo=npm&logoColor=white&labelColor=0b101b" alt="0 Dependencies">
  <img src="https://img.shields.io/badge/MCP-Ready-8b5cf6?style=for-the-badge&logo=anthropic&logoColor=white&labelColor=0b101b" alt="MCP Ready">
  <img src="https://img.shields.io/badge/Chains-9-3b82f6?style=for-the-badge&logo=ethereum&logoColor=white&labelColor=0b101b" alt="9 Chains">
  <img src="https://img.shields.io/badge/Node-%E2%89%A522-5FA04E?style=for-the-badge&logo=node.js&logoColor=white&labelColor=0b101b" alt="Node 22+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge&labelColor=0b101b" alt="MIT"></a>
</p>

<p align="center">
  <b><a href="#-quick-start">⚡ Quick Start</a></b> ·
  <b><a href="#-mcp-server">🤖 MCP Server</a></b> ·
  <b><a href="#-programmatic-api">📦 API</a></b> ·
  <b><a href="https://blixtrade.github.io">🌐 Live Web Scanner</a></b> ·  <b><a href="https://memecoinapi.com/?utm_source=github&utm_medium=readme&utm_campaign=multichain-wallet-tracker">🔌 Memecoin API</a></b> ·

  <b><a href="https://github.com/blixtrade">🛠️ All 45+ Tools</a></b>
</p>

<p align="center">
  <img src="assets/demo.svg" alt="multichain-wallet-tracker live terminal demo" width="880">
</p>

<p align="center">
  <b>Building a bot, scanner, or AI agent?</b> <a href="https://memecoinapi.com/?utm_source=github&utm_medium=readme&utm_campaign=multichain-wallet-tracker"><b>memecoinapi.com</b></a> gives you 88 hosted Solana, pump.fun &amp; multi-chain endpoints + live WebSocket + hosted MCP. &nbsp;<a href="https://memecoinapi.com/keys?utm_source=github&utm_medium=readme&utm_campaign=multichain-wallet-tracker"><b>Get an API key &rarr;</b></a>
</p>
---

## 💼 Supported Chains (9)

- **EVM (all 7 scanned in parallel from one `0x…` address):** Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Smart Chain & Avalanche (native gas coin + USDC/USDT balances, live USD pricing via DexScreener)
- **Solana:** SOL balance + SPL token accounts priced live
- **TON:** TON native balance + Jettons via TonAPI

---

## ⚡ Quick Start

```bash
# Scan an EVM wallet across all 7 EVM chains in parallel
npx -y github:blixtrade/multichain-wallet-tracker 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045

# Filter to one chain or scan Solana / TON wallets directly
npx -y github:blixtrade/multichain-wallet-tracker 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 --chain base
npx -y github:blixtrade/multichain-wallet-tracker <solana-wallet> --md
npx -y github:blixtrade/multichain-wallet-tracker <ton-wallet> --json
```

---

## 🤖 MCP Server

```json
{
  "mcpServers": {
    "multichain-wallet-tracker": {
      "command": "npx",
      "args": ["-y", "github:blixtrade/multichain-wallet-tracker", "--mcp"]
    }
  }
}
```

Tools (2): `wallet_portfolio` · `list_supported_chains`.

---

## 📦 Programmatic API

```js
import { getPortfolio } from "multichain-wallet-tracker";

const p = await getPortfolio("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");
console.log(p.totalUsd, p.holdings);
```

## 🧪 Contributing & License

Run offline tests with `npm test`. Part of **[Blix Trade](https://github.com/blixtrade)** · [SECURITY.md](SECURITY.md) · **MIT Licensed.**
