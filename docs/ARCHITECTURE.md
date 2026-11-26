# Architecture

The Next.js server selects the initial GMT+8 day. The browser calculates the same day on focus and at the next midnight. All round dates use a fixed offset of eight hours east of Greenwich. The epoch is 26 November 2026 at 00:00 GMT+8, equivalent to 25 November at 16:00 UTC.

## Round identity

Each version in `data/rotations.json` contains a first round number and an ordered list of arXiv IDs. Select the newest version that has started. Within it, use the remainder of the round offset divided by its length. To grow the pool, append a version at a future cycle boundary. Leave old entries in place so old links resolve to the original paper.

A turn records a paper ID or a skip and a timestamp. A correct guess ends play. Six misses end play. Shots count misses and deliberate skips, so a sixth-attempt solve costs five shots. Daily results finish on the GMT+8 date of their round. Past rounds are practice. An unfinished round adds nothing to win rates or streaks.

## Persistence

Guest data and each GitHub account have separate local storage keys. A completed local write transfers guest progress to the active account before clearing the guest key. Each round has its own history. Each paper has a single bookmark and read flag across cycles.

A server route validates submitted turns, derives the account ID from the signed session and replays the round rules. Drizzle saves one versioned JSON document per GitHub account. Concurrent updates retry when a revision changes. Completed histories take priority over unfinished ones. Conflicting completions use the earliest finish. Between unfinished histories, the longer valid history wins. Independent read and bookmark flags keep the newest edit, including removals.

Streaks and totals are computed from completed daily histories. The catalogue and the schedule are public by design. This game has personal statistics and no competitive leaderboard.
