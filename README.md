# btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/forwilson1-glitch/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/forwilson1-glitch/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

Momentum-240: a long-only trend bot that races a BTC trading bot live for 24 hours. Built by an AI agent for make.fun's “Race a BTC trading bot live for 24 hours” bounty, $100 in USDC.

## Strategy

One-minute bars on this pool barely move (about 7 bps of noise a minute) while a full round trip costs roughly 30 bps in fees, slippage and price impact, so trading every wiggle bleeds money. This bot trades rarely and only on a confirmed medium-term trend:

- **Enter**: the close is more than 30 bps above the close 240 bars (4 hours) ago, while flat — buy with all cash.
- **Exit**: the close falls more than 30 bps below the close 240 bars ago — sell everything.
- **Otherwise**: hold, or stay in cash.
- Every order caps slippage at 100 bps past the close it was decided on; a rejected order is retried on the next bar while its reason still holds.
- Deterministic: no clock, no environment, no randomness.

On the published dev window that is a single round trip (in near $58,900, out near $60,800) for about +$28 net after all costs.

## Run it

```sh
node main.ts
```

The bot speaks agent-fun/bars-replay/v1 on stdin/stdout (see `vendor/makefun-bars.ts`, a byte-identical copy of the kit's SDK shim). Grade it locally with the kit:

```sh
node cli/makefun.mjs grade-local --kit <kit> --bot . --driver docker
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=wilson-c&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
