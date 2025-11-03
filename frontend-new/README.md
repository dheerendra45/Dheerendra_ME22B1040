# Quantitative Trading Analytics Dashboard

A real-time cryptocurrency pair trading analytics dashboard with hedge ratio calculations, spread analysis, and statistical arbitrage metrics.

## Features

- **Real-time Price Charts**: OHLC candlestick charts with proper green/red colors
- **Live Analytics**: Z-Score, correlation, hedge ratio calculations from real data
- **Statistical Indicators**: ADF p-value, spread analysis, volatility metrics
- **Alert System**: Real-time alert evaluation and management
- **WebSocket Integration**: Live data streaming for real-time updates

## Getting Started

Follow these steps to run the frontend:

## Requirements

- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- Backend API running on `http://localhost:8000`

```sh
# Step 1: Navigate to the frontend directory
cd frontend-new

# Step 2: Install dependencies
npm install

# Step 3: Start the development server
npm run dev
```

The application will be available at `http://localhost:8080`

## Backend Integration

This frontend connects to a FastAPI backend that provides:

- `/data/` - OHLC candlestick data
- `/analytics/` - Real-time analytics calculations
- `/alerts/` - Alert management
- `/ws/updates` - WebSocket for live updates

Make sure the backend is running on `http://localhost:8000` before starting the frontend.

## Technology Stack

- React 18.3.1 with TypeScript
- Vite build tool
- TailwindCSS for styling
- Recharts for interactive charts
- Axios for HTTP requests
- WebSocket for real-time updates
- shadcn-ui components

## Project Structure

```
src/
├── components/     # React components
├── hooks/         # Custom React hooks
├── lib/           # Utility libraries
└── pages/         # Page components
```

## Development

The project uses:

- **Vite** for fast development and building
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **ESLint** for code linting
- **shadcn-ui** for UI components

## Deployment

Build the project for production:

```sh
npm run build
```

The built files will be in the `dist/` directory.
