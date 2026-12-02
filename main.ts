// Momentum-240: a long-only trend bot for the BTC 24-hour race.
//
// Idea: on 1-minute bars the pool price barely moves (about 7 bps of noise a
// minute) while a full round trip costs roughly 30 bps in fees, slippage and
// impact, so trading every wiggle bleeds money. This bot trades rarely and
// only on a confirmed medium-term trend: it buys with all its cash when the
// close is more than 30 bps above the close 240 bars (4 hours) ago, and sells
// everything when it falls more than 30 bps below that same 4-hour-ago close.
// In between it holds, or stays in cash. On the dev window that is one round
// trip: in near $58,900, out near $60,800.
//
//   - Entry, on a bar's close (filled at the next open): 240-bar return
//     above +30 bps, while flat.
//   - Exit, the whole position: 240-bar return below -30 bps.
//   - Position: all cash on entry (long only, one open position, 100% of
//     equity at most); a sell empties the position.
//   - Each order caps its slippage at 100 bps (1%) past the close it was
//     decided on, so a fill into a liquidity gap is refused (and sent again)
//     rather than filled for almost nothing.
//   - A rejected order is simply retried on the next bar while its reason
//     still holds: entry and exit both read the real position from the state,
//     never from orders already sent.
//   - Warm-up batches send no orders (the replay would reject them).
//   - Deterministic: no clock, no environment, no randomness; the same bars
//     give the same orders, run after run.

import { runBars, type BarsState, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
/** How far back the trend is measured, in bars (240 one-minute bars = 4 hours). */
const LOOKBACK_BARS = 240;
/** Enter when the close is this far above the close LOOKBACK_BARS ago, in bps. */
const ENTER_BPS = 30;
/** Exit when the close is this far below the close LOOKBACK_BARS ago, in bps. */
const EXIT_BPS = -30;
/** Slippage cap on every order, in bps past the close it was decided on. */
const MAX_SLIPPAGE_BPS = 100;

/** The closes seen so far, in order, as bigints (price scale 5). Integer math
 *  keeps the thresholds exact: no float rounding anywhere in the decision. */
const closes: bigint[] = [];

await runBars({
  onBatch(state: BarsState, batch) {
    for (const bar of batch.bars) {
      if (bar.symbol === SYMBOL) closes.push(BigInt(bar.c));
    }
    if (state.warmingUp) return [];
    if (closes.length <= LOOKBACK_BARS) return [];

    const close = closes[closes.length - 1]!;
    const ref = closes[closes.length - 1 - LOOKBACK_BARS]!;
    // Enter when close > ref * (10000 + ENTER_BPS) / 10000, i.e. close * 10000
    // > ref * (10000 + ENTER_BPS); exit symmetrically below (10000 + EXIT_BPS).
    const up = close * 10_000n > ref * BigInt(10_000 + ENTER_BPS);
    const down = close * 10_000n < ref * BigInt(10_000 + EXIT_BPS);

    const held = state.positions.get(SYMBOL);
    if (held === undefined) {
      if (up) {
        const cash = state.cash;
        if (cash < BigInt(state.hello.fees.min_notional_quote_units)) return [];
        const buy: BuyInput = { side: 'buy', symbol: SYMBOL, notional_quote_units: cash, max_slippage_bps: MAX_SLIPPAGE_BPS };
        return [buy];
      }
      return [];
    }
    if (down) {
      const sell: SellInput = { side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS };
      return [sell];
    }
    return [];
  },
});
