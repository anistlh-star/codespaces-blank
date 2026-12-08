# ElectroHub frontend

React 19 + Vite application for the ElectroHub e-commerce marketplace.

## Setup

Copy `.env.example` to `.env` and set the backend URL:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Then install and start the development server:

```bash
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

The storefront, cart, checkout, customer pages and admin dashboard use the backend API. Product images are served by the backend from MongoDB GridFS (with compatibility for previously uploaded local images).
