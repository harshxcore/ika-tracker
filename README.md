# IKA Analytics Dashboard (Sui Native)

A high-performance, blockchain-native dashboard for tracking $IKA token metrics, staking positions, and NFT reveals on the Sui network.

## 🚀 Features
- **Direct Blockchain Indexing**: Queries Sui JSON-RPC for real-time accuracy.
- **Interactive UI**: Custom SVG charts with glassmorphism aesthetics.
- **Pill-Shaped Navigation**: Modern centered header tabs for Token Tracker and Mainnet S1.
- **Individual Staking Lookup**: Season 1 wallet search (under construction).

## 🛠️ Tech Stack
- **Frontend**: Vite + Vanilla JS + CSS
- **Backend Indexer**: Node.js + @mysten/sui.js
- **Database**: Supabase (for metric history and caching)

## 📦 Deployment to Vercel
1. Push this repository to GitHub.
2. Connect to Vercel.
3. Add the following Environment Variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `BLOCKBERRY_API_KEY` (Optional, for holder data backup)
4. Build Command: `npm run build`
5. Output Directory: `dist`

---
*Created with 🔮 by Harsh raj*
