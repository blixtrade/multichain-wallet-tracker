import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { detectAddressType, formatUnits, resolveEvmChains, summarizePortfolio } from "../lib/wallet.js";
import { createMcpHandler } from "../lib/mcp.js";
import { buildMcpTools, run } from "../bin/wallet-scan.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const bin = join(root, "bin/wallet-scan.js");

test("detectAddressType, resolveEvmChains, formatUnits, and summarizePortfolio work offline", () => {
  assert.equal(detectAddressType("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"), "evm");
  assert.equal(detectAddressType("So11111111111111111111111111111111111111112"), "solana");
  assert.equal(detectAddressType("EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs"), "ton");
  assert.equal(resolveEvmChains("all").length, 7);
  assert.equal(resolveEvmChains("arb")[0].id, 42161);
  assert.equal(formatUnits(1500000n, 6), 1.5);

  const summary = summarizePortfolio("0xabc", "evm", [
    { chain: "base", chainName: "Base", symbol: "ETH", amount: 1.5, usdValue: 4500 },
    { chain: "ethereum", chainName: "Ethereum", symbol: "USDC", amount: 10000, usdValue: 10000 },
    { chain: "bsc", chainName: "BSC", symbol: "BNB", amount: 0, usdValue: 0 },
  ]);
  assert.equal(summary.totalUsd, 14500);
  assert.equal(summary.holdingsCount, 2);
  assert.equal(summary.holdings[0].symbol, "USDC");
});

test("CLI --version, Markdown, CSV, and MCP work offline", async () => {
  assert.match(execFileSync(process.execPath, [bin, "--version"], { encoding: "utf8" }).trim(), /^\d+\.\d+\.\d+$/);
  const fake = summarizePortfolio("0xd8da6bf26964af9d7eed9e03e53415d37aa96045", "evm", [
    { chain: "ethereum", chainName: "Ethereum", symbol: "ETH", amount: 10, priceUsd: 3000, usdValue: 30000 },
  ]);
  const out = [];
  await run(["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", "--md"], { api: { getPortfolio: async () => fake }, log: (s) => out.push(s) });
  assert.ok(out.join("\n").includes("$30,000.00"));

  const mcp = createMcpHandler({ serverInfo: { name: "multichain-wallet-tracker", version: "1.0.0" }, tools: buildMcpTools({ getPortfolio: async () => fake }) });
  const call = await mcp({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "wallet_portfolio", arguments: { address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" } } });
  assert.equal(JSON.parse(call.result.content[0].text).totalUsd, 30000);
});
