# Traded on the Hill Frontend

See what members of the US House and Senate are buying and selling, from their own financial disclosures: **[tradedonthehill.crnicholson.com](https://tradedonthehill.crnicholson.com)**

This is the website for [Traded on the Hill](https://github.com/crnicholson/traded-on-the-hill), which collects the data.

![The Charts page, showing which stocks each party's members favor](demo.png)

## What's in it

- **Latest:** the newest filings, with the week's biggest trade, most-bought stock and slowest filing.
- **Charts:** which stocks each party favors, how late reports arrive, trade sizes, and whose account trades were in.
- **Trades:** every trade, with filters for person, ticker, state, chamber, party, category and date.
- **Leaderboards:** the most active members, most traded stocks, biggest price moves since a trade, and latest filings.
- **Committees:** trades in industries that a member's committee oversees. The matching is rough, and a match doesn't mean anyone did anything wrong.
- **Scanned filings:** handwritten or scanned reports that can't be read automatically, with links to the originals.
- **Member, stock and filing pages:** each has its own link preview for sharing.
- **Themes:** Dark, White, Yahoo Finance-style and [Government website](https://tradedonthehill.crnicholson.com/?theme=gov).

## API Explorer

Build an API query with a form, run it, and copy the URL or download the JSON.

![The API Explorer with a query and its response](api-builder.png)

## Run locally

Start the API first:

```bash
git clone https://github.com/crnicholson/traded-on-the-hill.git
cd traded-on-the-hill
npm install
npm start
```

Then, in a new terminal, start the website:

```bash
git clone https://github.com/crnicholson/traded-on-the-hill-frontend.git
cd traded-on-the-hill-frontend
npm install
npm run dev -- -p 3001
```

Open `http://localhost:3001`. The API runs on `http://localhost:3000`.

### Settings

To change these, copy `.env.example` to `.env.local`.

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | Address of the API |
| `NEXT_PUBLIC_DATA_MODE` | `api` | Set to `static` to read trades from `public/trades.json` instead of the API |

To create the file for static mode, run this while the API is running:

```bash
curl "http://localhost:3000/api/trades/download" -o public/trades.json
```

Static mode hides the features that need the API: search, Leaderboards, Committees, the API Explorer and price changes.

### Tests

```bash
node --test tests/*.test.mjs
```

## About the data

- Members report a range, such as $1,001 to $15,000, not an exact amount. Dollar totals in Charts use the bottom of each range.
- Members have up to 45 days to report a trade, so recent trades may be missing.
- Trades dated in the future are treated as filing mistakes and hidden.
- Price changes show how a stock moved after a trade, not what the member made or lost.
- Filings are read automatically and can contain errors. Check the original report before relying on a trade.

This is not financial advice. For image credits, see [THIRD_PARTY.md](THIRD_PARTY.md).

## License

The code is [MIT licensed](LICENSE). The license does not cover the disclosure data, company logos or other third-party material. Federal law restricts some uses of these disclosure reports, including most commercial ones: see [5 U.S.C. § 13107(c)](https://www.law.cornell.edu/uscode/text/5/13107).
