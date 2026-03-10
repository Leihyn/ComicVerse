/**
 * SKR Token Integration
 *
 * SKR is the native asset of the Solana Mobile / Seeker ecosystem.
 * ComicVerse uses SKR as the in-app currency:
 * - Tip creators in SKR
 * - Pay SKR for "Fast Pass" early episode access
 * - Bronze Panel Moments cost a small SKR fee
 */

import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
} from '@solana/web3.js';
import {
  getAssociatedTokenAddress,
  createTransferInstruction,
  createAssociatedTokenAccountInstruction,
  getAccount,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';

// SKR Token Mint Address (Solana Mobile Seeker token — mainnet)
export const SKR_MINT = new PublicKey('SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3');

// Pricing in SKR (base units, adjust decimals based on token config)
export const SKR_PRICES = {
  TIP_SMALL: 1_000_000,     // ~1 SKR
  TIP_MEDIUM: 5_000_000,    // ~5 SKR
  TIP_LARGE: 10_000_000,    // ~10 SKR
  FAST_PASS: 2_000_000,     // ~2 SKR per episode
  BRONZE_MOMENT: 500_000,   // ~0.5 SKR
};

/**
 * Get SKR token balance for a wallet
 */
export async function getSKRBalance(
  connection: Connection,
  walletPubkey: PublicKey,
): Promise<number> {
  try {
    const tokenAccount = await getAssociatedTokenAddress(
      SKR_MINT,
      walletPubkey,
    );
    const account = await getAccount(connection, tokenAccount);
    return Number(account.amount);
  } catch {
    return 0;
  }
}

/**
 * Build a SKR tip transaction for a creator
 */
export async function buildTipTransaction(
  connection: Connection,
  senderPubkey: PublicKey,
  creatorPubkey: PublicKey,
  amount: number,
): Promise<Transaction> {
  const senderTokenAccount = await getAssociatedTokenAddress(
    SKR_MINT,
    senderPubkey,
  );
  const creatorTokenAccount = await getAssociatedTokenAddress(
    SKR_MINT,
    creatorPubkey,
  );

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

  const tx = new Transaction({
    blockhash,
    lastValidBlockHeight,
    feePayer: senderPubkey,
  });

  // Create creator's token account if it doesn't exist
  try {
    await getAccount(connection, creatorTokenAccount);
  } catch {
    tx.add(
      createAssociatedTokenAccountInstruction(
        senderPubkey,
        creatorTokenAccount,
        creatorPubkey,
        SKR_MINT,
      ),
    );
  }

  // Transfer SKR
  tx.add(
    createTransferInstruction(
      senderTokenAccount,
      creatorTokenAccount,
      senderPubkey,
      amount,
    ),
  );

  return tx;
}

/**
 * Build a Fast Pass purchase transaction
 * Sends SKR to the ComicVerse treasury
 */
export async function buildFastPassTransaction(
  connection: Connection,
  buyerPubkey: PublicKey,
): Promise<Transaction> {
  // ComicVerse treasury - receives Fast Pass payments
  // TODO: Replace with actual treasury address
  const TREASURY = new PublicKey('CVrs7kM2AwCatT5rEZzK9mfVbXgbahHLGpCPyfTRPzjk');

  return buildTipTransaction(
    connection,
    buyerPubkey,
    TREASURY,
    SKR_PRICES.FAST_PASS,
  );
}

/**
 * Format SKR amount for display (assumes 6 decimals)
 */
export function formatSKR(amount: number, decimals = 6): string {
  const value = amount / Math.pow(10, decimals);
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K SKR`;
  if (value >= 1) return `${value.toFixed(1)} SKR`;
  return `${value.toFixed(3)} SKR`;
}
