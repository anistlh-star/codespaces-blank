# ElectroHub — E-commerce Marketplace

ElectroHub is a React/Vite storefront with an Express/MongoDB API. The application includes product browsing, seller listings, a shopping cart, COD checkout, orders, wishlists, customer accounts and an administrator dashboard.

## Requirements
- Node.js 20+
- MongoDB (local or hosted)
- npm

## Backend setup
1. Open `ecommerce/backend`.
2. Copy `.env.example` to `.env` and configure MongoDB, JWT and optional email credentials.
3. Install dependencies and start the API:

```bash
npm install
npm run dev
```

The backend listens on port 5000 by default.

## Frontend setup
1. Open `ecommerce/frontend`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_BACKEND_URL` to the backend origin (for example, `http://localhost:5000`).
4. Install dependencies and start Vite:

```bash
npm install
npm run dev
```

Vite normally serves the app at `http://localhost:5173`.

## Image storage
New product and category image uploads use MongoDB GridFS. Keep the MongoDB database persistent and backed up. Older files in `ecommerce/backend/uploads/images` remain supported for compatibility.

## Removed infrastructure
This branch no longer uses Redis, BullMQ, ChromaDB, Groq, Hugging Face embeddings, Multer or Docker. AI features have been removed. Images are stored in MongoDB GridFS and API data is read directly from MongoDB.

## Current checkout limitation
Cash on Delivery is the only enabled payment method. A card gateway has not been integrated.
