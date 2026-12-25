# Multi-Chain Wallet Portfolio Tracker & MCP Server (9 Chains)

Zero-dependency, **zero-API-key** multi-chain wallet net-worth scanner + **native MCP server** across **9 blockchains**: **Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Smart Chain, Avalanche, Solana, and TON**. Paste any `0x…` address to scan all 7 EVM chains in parallel, or paste any Solana/TON wallet!

[![GitHub stars](https://img.shields.io/github/stars/blixtrade/multichain-wallet-tracker?style=flat&color=14f195)](https://github.com/blixtrade/multichain-wallet-tracker/stargazers) ![Node 22+](https://img.shields.io/badge/node-%E2%89%A522-5FA04E?logo=node.js&logoColor=white) ![Dependencies: 0](https://img.shields.io/badge/dependencies-0-2ea44f) ![MCP Ready](https://img.shields.io/badge/MCP-ready-7c3aed) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![CI](https://github.com/blixtrade/multichain-wallet-tracker/actions/workflows/test.yml/badge.svg)](https://github.com/blixtrade/multichain-wallet-tracker/actions/workflows/test.yml)

## Quick start (CLI)

```bash
# Scan an EVM wallet across all 7 EVM chains (ETH, Base, Arb, OP, Polygon, BSC, Avax) at once
npx -y github:blixtrade/multichain-wallet-tracker 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045

# Filter to a single chain, or scan Solana / TON wallets directly
npx -y github:blixtrade/multichain-wallet-tracker 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 --chain base
npx -y github:blixtrade/multichain-wallet-tracker <solana-wallet> --md
npx -y github:blixtrade/multichain-wallet-tracker <ton-wallet> --json
```

Add `--json`, `--csv`, or `--md` for scripts, bots, and spreadsheets.

## Use as an MCP Server (Claude Desktop / Cursor / Claude Code)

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

Tools (2): `wallet_portfolio`, `list_supported_chains`.

## Programmatic API

```js
import { getPortfolio } from "multichain-wallet-tracker";

const p = await getPortfolio("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");
console.log(p.totalUsd, p.holdings);
```

Part of the free open-source **[Blix Trade](https://github.com/blixtrade)** multi-chain toolkit. MIT Licensed.
