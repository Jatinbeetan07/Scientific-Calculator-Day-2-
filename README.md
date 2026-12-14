# MERN Scientific Calculator

A React calculator backed by an Express API and MongoDB calculation history. It supports arithmetic, parentheses, powers, roots, factorials, constants, trigonometric functions, and logarithms with any valid base.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your local MongoDB URL or your own Atlas connection string. Do not commit credentials.
3. Install dependencies from the project root:

   ```sh
   npm install
   ```

4. Start the API and frontend in separate terminals:

   ```sh
   npm run dev:server
   npm run dev:client
   ```

5. Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`).

The API listens on port `5001` by default. Set `PORT` in `.env` to change it. The Vite development server proxies `/api` requests to the API.

## Scientific functions

- Basic arithmetic: `+`, `-`, `*`, `/`; parentheses and operator precedence
- Powers with `^`; roots with `sqrt(x)` and `cbrt(x)`
- Trigonometry: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`
- Logarithms: `ln(x)`, `log10(x)`, `log(x)` (base 10), and `log(x, base)` for any valid base
- Other functions: `abs`, `exp`, `fact`; constants `pi` and `e`
- Trigonometric functions default to degrees; use the toggle to switch to radians

Invalid expressions, division by zero, invalid logarithm domains/bases, and invalid factorial inputs return clear errors. Each successful calculation is saved in MongoDB and appears in the recent-history list.

## Checks

```sh
npm test
npm run build
```
# Scientific-Calculator-Day-2-
# Scientific-Calculator-Day-2-
