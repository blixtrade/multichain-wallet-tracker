export declare const EVM_CHAINS: Record<string, any>;
export declare function detectAddressType(addr: string): "evm" | "solana" | "ton" | null;
export declare function resolveEvmChains(chainHint?: string): Array<Record<string, any>>;
export declare function formatUnits(rawBig: bigint, decimals?: number): number;
export declare function summarizePortfolio(address: string, addressType: string, holdings: Array<Record<string, any>>, unavailable?: string[]): Record<string, any>;
export declare function getPortfolio(address: string, opts?: { chain?: string }): Promise<Record<string, any>>;
export declare function createMcpHandler(opts: Record<string, any>): (msg: Record<string, any>) => Promise<Record<string, any> | null>;
export declare function startMcpServer(opts: Record<string, any>): void;
