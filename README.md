# Traded on the Hill

Very simple [frontend](https://capitol.crnicholson.com) component for [Capitol API](https://github.com/crnicholson/capitol-api) to view data. 

![image](demo.png)

## Explore the data

The Charts tab uses every record matching the filters, and sticks to questions
the other pages don't answer:

- Which widely traded stocks each party's members favor, adjusted for how many
  members of each party report trades.
- How many days reports take to arrive, against the 45-day deadline. Amendments
  are left out.
- How trades and dollars split by trade size, using the bottom of each range.
- Whose account trades were in: the member's, a spouse's, a child's or joint.

The views work with both the live API and the static snapshot. Reports with
missing or invalid dates are left out of the filing chart. All queries,
downloads, totals, and visualizations exclude future-dated trades using the current
date in America/New_York. The source data remains unchanged.
Charts never show profits or investment returns.

Run the aggregation and query checks with `node --test tests/*.test.mjs`.

## API Builder

If you want to play around with the API and learn how to use it, you can use this to build API queries. 

![api](api-builder.png)

## Usage

### Use the Website

[capitol.crnicholson.com](https://capitol.crnicholson.com).

### Run Locally

Run:

```
git clone https://github.com/crnicholson/capitol-api.git
cd capitol-api
npm install
npm start
```

Next, in a new terminal:

```
git clone https://github.com/crnicholson/capitol-api-frontend.git
cd capitol-api-frontend
npm install
npm run dev
```

Then, you should be able to access the website at `http://localhost:3001` with the server running on `http://localhost:3000`.
