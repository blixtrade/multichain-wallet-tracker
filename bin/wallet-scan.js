#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { EVM_CHAINS, getPortfolio } from "../lib/wallet.js";
import { startMcpServer } from "../lib/mcp.js";

const HELP = `multichain-wallet-tracker: zero-dependency 9-chain wallet net-worth scanner & MCP server

Usage:
  wallet-scan <address> [--chain all|eth|base|arb|op|polygon|bsc|avax] [options]
  wallet-scan --mcp

Supports:
  - EVM 0x... addresses (scans Ethereum, Base, Arbitrum, Optimism, Polygon, BSC & Avalanche in parallel!)
  - Solana base58 addresses (SOL + SPL tokens)
  - TON EQ.../UQ... addresses (TON + Jettons)

Options:
  --chain <name>  Filter EVM scan to one chain (default: all 7 EVM chains)
  --json / --csv / --md
  --mcp           Start zero-key MCP stdio server for Claude Desktop / Cursor
  --version, -v   Show version
  --help, -h      Show help
`;

function parseArgs(argv) {
  const out = { _: [] };
  const bools = new Set(["json", "csv", "md", "mcp", "help", "version"]);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h") { out.help = true; continue; }
    if (a === "-v") { out.version = true; continue; }
    if (!a.startsWith("--")) { out._.push(a); continue; }
    const eq = a.indexOf("=");
    if (eq > 2) { out[a.slice(2, eq)] = a.slice(eq + 1); continue; }
    const k = a.slice(2);
    const next = argv[i + 1];
    if (bools.has(k) || next === undefined || next.startsWith("--")) out[k] = true;
    else { out[k] = next; i++; }
  }
  return out;
}

const usd = (n) => (n == null ? "-" : `$${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

function formatPortfolio(p, md = false) {
  const head = md
    ? `## Wallet \`${p.address}\` — Total ${usd(p.totalUsd)}\n`
    : `Wallet ${p.address} (${p.addressType.toUpperCase()}) · Total ${usd(p.totalUsd)}\n`;
  if (!p.holdings.length) return head + "No non-zero balances found.";
  const headers = ["CHAIN", "ASSET", "AMOUNT", "USD VALUE"];
  const rows = p.holdings.map((h) => [h.chainName, h.symbol, String(h.amount), usd(h.usdValue)]);
  if (md) return head + [`| ${headers.join(" | ")} |`, `| ${headers.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
  const w = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  const line = (r) => r.map((v, i) => v.padEnd(w[i])).join("  ");
  return head + [line(headers), w.map((n) => "-".repeat(n)).join("  "), ...rows.map(line)].join("\n");
}

function toCsv(p) {
  const esc = (v) => { const s = String(v ?? ""); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const h = ["wallet", "chain", "symbol", "amount", "priceUsd", "usdValue"];
  return [h.join(","), ...p.holdings.map((x) => [p.address, x.chain, x.symbol, x.amount, x.priceUsd ?? "", x.usdValue ?? ""].map(esc).join(","))].join("\n");
}

export function buildMcpTools(api = { getPortfolio }) {
  return [
    {
      name: "wallet_portfolio",
      description: "Scan any EVM (across Ethereum, Base, Arbitrum, Optimism, Polygon, BSC, Avalanche in parallel), Solana, or TON wallet for native & token balances and total USD net worth. Zero API keys.",
      inputSchema: {
        type: "object",
        properties: {
          address: { type: "string", description: "EVM 0x..., Solana base58, or TON EQ... wallet address." },
          chain: { type: "string", description: "Optional EVM chain filter (default 'all' scans all 7 EVM chains)." },
        },
        required: ["address"],
      },
      handler: async ({ address, chain = "all" }) => api.getPortfolio(address, { chain }),
    },
    {
      name: "list_supported_chains",
      description: "List all 9 supported blockchains for wallet portfolio tracking.",
      inputSchema: { type: "object", properties: {} },
      handler: async () => [...Object.keys(EVM_CHAINS), "solana", "ton"],
    },
  ];
}

export async function run(argv, { api = { getPortfolio }, log = console.log, exit = process.exit, mcpStarter = startMcpServer } = {}) {
  const args = parseArgs(argv);
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  if (args.version) { log(pkg.version); return; }
  if (args.mcp) { mcpStarter({ serverInfo: { name: "multichain-wallet-tracker", version: pkg.version }, tools: buildMcpTools(api) }); return; }
  if (args.help || !args._.length) { log(HELP); exit(args.help ? 0 : 1); return; }

  const portfolio = await api.getPortfolio(args._[0], { chain: args.chain || "all" });
  if (args.json) log(JSON.stringify(portfolio, null, 2));
  else if (args.csv) log(toCsv(portfolio));
  else log(formatPortfolio(portfolio, Boolean(args.md)));
  return portfolio;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run(process.argv.slice(2)).catch((e) => { console.error("Error:", e?.message || e); process.exit(1); });
}
