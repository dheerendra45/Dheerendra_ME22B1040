# CryptoFlex Analytics - Real-Time Trading Dashboard

> **Professional cryptocurrency trading analytics platform with real-time data streaming, advanced statistical analysis, and live candlestick visualization.**

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [Using the Dashboard](#-using-the-dashboard)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Testing](#-testing)
- [Troubleshooting](#-troubleshooting)
- [Future Enhancements](#-future-enhancements)

---

## 🎯 Overview

**CryptoFlex Analytics** is a full-stack quantitative trading analytics application designed for real-time cryptocurrency market analysis. The platform connects to **Binance** live data streams and provides:

- **Real-time candlestick charts** with 200+ historical candles
- **Multi-symbol support** (BTCUSDT, ETHUSDT, and more)
- **Statistical analysis** (hedge ratios, Z-scores, correlation matrices)
- **Live WebSocket updates** for tick-by-tick price streaming
- **Professional UI** with responsive dark-mode design

This project demonstrates modern full-stack development practices including:

- RESTful API design with FastAPI
- Real-time WebSocket communication
- React frontend with TypeScript
- Data ingestion and caching strategies
- Statistical computing with Pandas/NumPy

---

## ✨ Key Features

### 🔴 Real-Time Data Streaming

- **Live Binance WebSocket integration** - Direct connection to Binance market data streams
- **Tick aggregation** - Real-time tick data aggregated into OHLC candles
- **WebSocket broadcasting** - Instant updates pushed to all connected clients
- **No lag or delays** - Sub-second latency for price updates

### 📊 Professional Candlestick Charts

- **Interactive OHLC visualization** - Professional-grade candlestick charts using Recharts
- **200+ historical candles** - Complete price history loaded on startup
- **Live candle formation** - Watch candles form in real-time as trades execute
- **Smooth transitions** - No chart jumping or data replacement issues

### 🔄 Multi-Symbol Support

- **Instant symbol switching** - Toggle between BTCUSDT, ETHUSDT seamlessly
- **Independent caches** - Each symbol maintains separate data storage
- **Auto-refresh on change** - Historical data fetched automatically when switching symbols

### 📈 Advanced Analytics

- **Statistical analysis** - Hedge ratios, spread calculations, Z-scores
- **Correlation matrices** - Cross-symbol correlation analysis
- **ADF tests** - Stationarity testing for pairs trading
- **Rolling windows** - Time-series analysis with configurable windows

### 🎨 Modern User Interface

- **Responsive design** - Works on desktop, tablet, and mobile
- **Dark mode theme** - Professional trading interface
- **TailwindCSS styling** - Clean, modern component design
- **shadcn/ui components** - High-quality UI component library

---

## 🛠️ Technology Stack

### Backend

| Technology      | Purpose                                      |
| --------------- | -------------------------------------------- |
| **FastAPI**     | High-performance async web framework         |
| **Uvicorn**     | ASGI server for production deployment        |
| **WebSocket**   | Bi-directional real-time communication       |
| **SQLAlchemy**  | SQL toolkit and ORM for data persistence     |
| **Binance API** | Live market data from Binance exchange       |
| **Pandas**      | Data manipulation and time-series analysis   |
| **NumPy**       | Numerical computing and array operations     |
| **Statsmodels** | Statistical tests (OLS regression, ADF test) |
| **SQLite**      | Lightweight database for caching             |

### Frontend

| Technology        | Purpose                          |
| ----------------- | -------------------------------- |
| **React 18**      | Component-based UI library       |
| **TypeScript**    | Type-safe JavaScript development |
| **Vite**          | Fast build tool and dev server   |
| **Recharts**      | Data visualization and charting  |
| **TailwindCSS**   | Utility-first CSS framework      |
| **shadcn/ui**     | Accessible component library     |
| **WebSocket API** | Real-time data connection        |

---

## 🏗️ Project Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT BROWSER                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  React Frontend (http://localhost:5173)             │   │
│  │  - Dashboard with Live Charts                       │   │
│  │  - Symbol Selector (BTC/ETH)                        │   │
│  │  - WebSocket Connection Manager                     │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────┬─────────────────────┬────────────────────┘
                 │                     │
                 │ HTTP/REST           │ WebSocket
                 │ (GET /data)         │ (ws://localhost:8000/ws/updates)
                 │                     │
┌────────────────┴─────────────────────┴────────────────────┐
│         FastAPI Backend (http://localhost:8000)           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  WebSocket Manager                                   │  │
│  │  - Broadcasts live ticks to all clients             │  │
│  │  - Maintains active connections list                │  │
│  └─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  REST API Routes                                     │  │
│  │  - /data (OHLC candles)                             │  │
│  │  - /analytics (statistics)                          │  │
│  │  - /health (system status)                          │  │
│  └─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Cache Service (In-Memory)                          │  │
│  │  - Completed candles (historical)                   │  │
│  │  - Current candles (forming)                        │  │
│  │  - Tick buffer (recent ticks)                       │  │
│  └─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Binance WebSocket Ingestor                         │  │
│  │  - Connects to wss://stream.binance.com:9443       │  │
│  │  - Subscribes to trade streams                      │  │
│  │  - Aggregates ticks into candles                    │  │
│  └─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Binance REST API Service                           │  │
│  │  - Fetches historical klines on startup             │  │
│  │  - Populates cache with 200 candles                 │  │
│  └─────────────────────────────────────────────────────┘  │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ HTTPS
                 │
┌────────────────┴────────────────────────────────────────┐
│          Binance Exchange API                           │
│  - REST API (https://api.binance.com/api/v3)           │
│  - WebSocket Streams (wss://stream.binance.com:9443)   │
│  - Real-time Trade Data                                │
│  - Historical Kline (Candlestick) Data                 │
└──────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Startup**: Backend fetches 200 historical candles via Binance REST API
2. **WebSocket Connection**: Frontend establishes WS connection to backend
3. **Live Streaming**: Binance WebSocket sends trade ticks to backend
4. **Aggregation**: Backend aggregates ticks into 1-minute OHLC candles
5. **Broadcasting**: Live candles broadcast to all frontend clients
6. **Polling**: Frontend polls `/data` endpoint every 60s for cache sync
7. **Symbol Switch**: New symbol triggers historical data fetch + cache update

---

## ⚙️ Installation & Setup

### Prerequisites

Before starting, ensure you have:

- **Python 3.8+** (recommended: Python 3.10 or 3.11)
- **Node.js 16+** with npm
- **Git** (to clone the repository)
- **Internet connection** (for Binance API access)

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd quant-analytics-app
```

### Step 2: Backend Setup

1. **Navigate to backend directory**:

   ```bash
   cd backend
   ```

2. **Create a virtual environment** (recommended):

   ```bash
   python -m venv venv

   # Activate on Windows PowerShell:
   venv\Scripts\Activate.ps1

   # Activate on Linux/Mac:
   source venv/bin/activate
   ```

3. **Install dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:

   ```bash
   # Copy the example environment file
   cp .env.example .env

   # Or on Windows:
   copy .env.example .env
   ```

   The `.env` file contains important configuration:

   ```bash
   # Database Configuration (SQLite - no setup required)
   DATABASE_URL=sqlite:///./quant_data.db

   # Use live Binance data
   USE_BINANCE=true

   # Trading symbols
   SYMBOLS=btcusdt,ethusdt

   # Logging level
   LOG_LEVEL=INFO
   ```

   **Note about Database**:

   - **SQLite** (default): No setup required - database file created automatically
   - **MySQL** (optional): Uncomment MySQL DATABASE_URL and set up MySQL server

   Available configuration options:

   - `DATABASE_URL` - Database connection string (SQLite default, MySQL optional)
   - `USE_BINANCE` - Use live Binance data (default: `true`)
   - `SYMBOLS` - Comma-separated list of trading pairs (default: `btcusdt,ethusdt`)
   - `LOG_LEVEL` - Logging verbosity (default: `INFO`)
   - `BINANCE_STREAM_TYPE` - WebSocket stream type (default: `trade`)
   - `BINANCE_MAX_RETRIES` - Connection retry attempts (default: `10`)

5. **Database Setup** (automatic):

   The database tables are created automatically when you first run the application. The SQLite database file (`quant_data.db`) will be created in the backend directory and stores:

   - Historical tick data for analysis
   - Trade information with timestamps
   - Price and quantity records

### Step 3: Frontend Setup

1. **Navigate to frontend directory**:

   ```bash
   cd ../frontend-new
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **No additional configuration needed** - Frontend automatically connects to `http://localhost:8000`

---

## 🚀 Running the Application

### Start Backend Server

1. **Navigate to backend folder**:

   ```bash
   cd backend
   ```

2. **Start the FastAPI server**:

   ```bash
   python run.py
   ```

   You should see:

   ```
   🚀 Starting backend server...
    Retrieved 200 candles for BTCUSDT
    Retrieved 200 candles for ETHUSDT
   INFO:     Uvicorn running on http://0.0.0.0:8000
   ```

3. **Backend is ready** at `http://localhost:8000`

4. **Optional**: View API documentation at:
   - Swagger UI: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`

### Start Frontend Application

1. **Open a new terminal** and navigate to frontend:

   ```bash
   cd frontend-new
   ```

2. **Start the development server**:

   ```bash
   npm run dev
   ```

   You should see:

   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:5173/
   ```

3. **Frontend is ready** at `http://localhost:5173`

### Access the Dashboard

Open your web browser and navigate to:

**http://localhost:5173**

You should see:

- Live candlestick chart with 200 historical candles
- Symbol selector dropdown (BTC/ETH)
- Real-time price updates every second
- Statistics panel with analytics

---

## 🎮 Using the Dashboard

### Dashboard Overview

The main dashboard consists of:

1. **Header Bar**

   - Application title "CryptoFlex Analytics"
   - Current timestamp and connection status

2. **Symbol Selector**

   - Dropdown to switch between BTCUSDT and ETHUSDT
   - Instant data refresh on symbol change

3. **Price Chart (Main Chart)**

   - Candlestick visualization with 100 visible candles
   - Green candles = bullish (close > open)
   - Red candles = bearish (close < open)
   - Hover to see OHLC values and timestamp

4. **Statistics Panel**

   - Current Price
   - 24h Change (%)
   - Volume
   - Number of ticks received

5. **Live Status Indicator**
   - Green dot = WebSocket connected
   - Red dot = WebSocket disconnected

### Features in Action

#### Switching Between Symbols

1. Click the **Symbol Selector** dropdown
2. Choose **BTCUSDT** or **ETHUSDT**
3. Chart automatically:
   - Fetches new historical data
   - Clears old symbol's data
   - Displays new symbol's price chart
   - Connects to new symbol's WebSocket stream

#### Watching Live Candles Form

- Every second, the **last candle** updates with new trades
- When 1 minute completes:
  - Current candle finalizes
  - New candle starts forming
  - Chart smoothly adds new candle without jumping

#### Checking System Health

1. Open browser console (F12)
2. Look for messages:

   ```
   WebSocket connected
   🔄 Symbol changed from BTCUSDT to ETHUSDT
   Data fetched: 200 candles
   ```

3. Or visit `http://localhost:8000/health` to see:
   ```json
   {
     "status": "healthy",
     "ticks_received": 50000,
     "ticks_stored": 50000,
     "websocket_clients": 1,
     "symbols": {
       "BTCUSDT": { "candles": 1000, "price": 110306.5 },
       "ETHUSDT": { "candles": 1000, "price": 3849.25 }
     }
   }
   ```

---

## 📡 API Documentation

### Base URL

```
http://localhost:8000
```

### Endpoints

#### 1. Get OHLC Candle Data

```
GET /data/
```

**Query Parameters:**

- `symbol` (required) - Trading pair (e.g., `BTCUSDT`, `ETHUSDT`)
- `limit` (optional) - Number of candles to return (default: 100, max: 1000)
- `timeframe` (optional) - Candle interval (default: `1m`)

**Response:**

```json
{
  "symbol": "BTCUSDT",
  "candles": [
    {
      "time": "2025-11-02T10:30:00Z",
      "open": 110250.0,
      "high": 110350.0,
      "low": 110200.0,
      "close": 110300.0,
      "volume": 15.5,
      "is_live": false
    }
  ]
}
```

#### 2. Get Analytics

```
GET /analytics/
```

**Query Parameters:**

- `symbol1` (required) - First trading pair
- `symbol2` (required) - Second trading pair
- `window` (optional) - Rolling window size (default: 30)

**Response:**

```json
{
  "hedge_ratio": 28.65,
  "spread_mean": 0.52,
  "spread_std": 2.15,
  "zscore": 1.85,
  "correlation": 0.92,
  "adf_pvalue": 0.03
}
```

#### 3. System Health Check

```
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "ticks_received": 66337,
  "ticks_stored": 66337,
  "websocket_clients": 1,
  "errors": 0,
  "symbols": {
    "BTCUSDT": {
      "candles": 1000,
      "last_price": 110306.5
    }
  }
}
```

#### 4. WebSocket Connection

```
WS ws://localhost:8000/ws/updates
```

**Message Format:**

```json
{
  "type": "tick",
  "symbol": "BTCUSDT",
  "price": 110306.5,
  "live_candle": {
    "time": "2025-11-02T10:45:00Z",
    "open": 110300.0,
    "high": 110350.0,
    "low": 110290.0,
    "close": 110306.5,
    "volume": 8.2,
    "is_live": true
  }
}
```

---

## 📁 Project Structure

```
quant-analytics-app/
├── backend/                      # FastAPI backend application
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py               # Application entry point, WebSocket setup
│   │   ├── config.py             # Configuration and environment variables
│   │   ├── models/
│   │   │   ├── tick_data.py      # SQLAlchemy database models
│   │   │   └── analytics.py      # Pydantic response schemas
│   │   ├── routes/
│   │   │   ├── data_routes.py    # /data endpoints (OHLC data)
│   │   │   ├── analytics_routes.py # /analytics endpoints
│   │   │   └── alert_routes.py   # /alerts endpoints
│   │   ├── services/
│   │   │   ├── binance_websocket_ingestor.py  # Live data streaming
│   │   │   ├── binance_api_service.py         # Historical data fetching
│   │   │   ├── cache_service.py               # In-memory data cache
│   │   │   ├── analytics_engine.py            # Statistical computations
│   │   │   ├── storage_service.py             # Database operations
│   │   │   └── alert_manager.py               # Alert system
│   │   └── utils/
│   │       ├── helpers.py         # Utility functions
│   │       └── regression_tools.py # Statistical helpers
│   ├── tests/                    # Unit tests
│   │   ├── test_ingestion.py
│   │   ├── test_analytics.py
│   │   └── test_alerts.py
│   ├── requirements.txt          # Python dependencies
│   ├── run.py                    # Server startup script
│   └── README.md
│
├── frontend-new/                 # React frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── PriceChart.tsx    # Main candlestick chart
│   │   │   ├── SpreadChart.tsx   # Spread visualization
│   │   │   ├── ZScoreChart.tsx   # Z-score chart
│   │   │   ├── CorrelationHeatmap.tsx  # Correlation matrix
│   │   │   ├── AlertPanel.tsx    # Alerts display
│   │   │   ├── StatsPanel.tsx    # Statistics display
│   │   │   ├── Header.tsx        # App header
│   │   │   ├── ExportButton.tsx  # Data export
│   │   │   └── ui/               # shadcn/ui components
│   │   ├── hooks/
│   │   │   ├── useLiveData.js    # Main data fetching hook
│   │   │   ├── use-toast.ts      # Toast notifications
│   │   │   └── use-mobile.tsx    # Responsive utilities
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx     # Main dashboard page
│   │   │   ├── Index.tsx         # Landing page
│   │   │   └── NotFound.tsx      # 404 page
│   │   ├── lib/
│   │   │   └── utils.ts          # Utility functions
│   │   ├── App.tsx               # Root component
│   │   ├── main.tsx              # Application entry point
│   │   └── index.css             # Global styles
│   ├── public/
│   │   └── robots.txt
│   ├── index.html                # HTML template
│   ├── package.json              # Node dependencies
│   ├── tsconfig.json             # TypeScript configuration
│   ├── vite.config.ts            # Vite build configuration
│   ├── tailwind.config.ts        # TailwindCSS configuration
│   └── README.md
│
└── README.md                     # This file (project documentation)
```

### Key Files Explained

#### Backend Core Files

- **`app/main.py`** - FastAPI application setup, WebSocket manager, startup events
- **`app/services/binance_websocket_ingestor.py`** - Connects to Binance WebSocket, streams live trades
- **`app/services/binance_api_service.py`** - Fetches historical candlestick data from Binance REST API
- **`app/services/cache_service.py`** - In-memory storage for ticks and candles, thread-safe operations
- **`app/routes/data_routes.py`** - REST endpoints for fetching OHLC data

#### Frontend Core Files

- **`src/hooks/useLiveData.js`** - Custom React hook managing WebSocket connection, data fetching, caching
- **`src/components/PriceChart.tsx`** - Recharts-based candlestick visualization
- **`src/pages/Dashboard.tsx`** - Main dashboard layout with all components

---

## 🧪 Testing

### Backend Tests

Run the test suite:

```bash
cd backend
pytest tests/ -v
```

**Test Coverage:**

- `test_ingestion.py` - WebSocket data ingestion, tick storage, candle aggregation
- `test_analytics.py` - Statistical calculations (OLS, Z-score, correlation, ADF test)
- `test_alerts.py` - Alert rule creation, evaluation, triggering

**Example Output:**

```
tests/test_ingestion.py::test_tick_storage PASSED
tests/test_analytics.py::test_hedge_ratio_calculation PASSED
tests/test_alerts.py::test_alert_triggering PASSED
======================== 3 passed in 2.5s ========================
```

### Manual Testing

1. **Test Symbol Switching**:

   - Switch between BTC and ETH
   - Verify different prices displayed
   - Check console for "Symbol changed" message

2. **Test Live Updates**:

   - Watch the last candle update every second
   - Verify WebSocket status indicator is green
   - Check backend logs for "Broadcasting tick" messages

3. **Test Historical Data**:
   - Refresh page (Ctrl+R)
   - Verify 200 candles load immediately
   - Check backend logs for "Retrieved 200 candles" message

---

## 🐛 Troubleshooting

### Problem: No Data Appearing on Chart

**Symptoms:**

- Empty chart
- No candles visible
- WebSocket status shows disconnected

**Solutions:**

1. Check internet connection (required for Binance API)
2. Verify backend is running: `http://localhost:8000/health`
3. Check backend logs for errors:
   ```
   ❌ Failed to fetch historical data
   ❌ WebSocket connection failed
   ```
4. Hard refresh browser: `Ctrl + Shift + R`
5. Check firewall isn't blocking port 8000 or Binance WebSocket

---

### Problem: Same Data for BTC and ETH

**Symptoms:**

- Switching symbols doesn't change chart
- BTC and ETH show identical prices

**Solutions:**

1. Hard refresh browser: `Ctrl + Shift + R`
2. Check browser console for symbol change logs:
   ```
   🔄 Symbol changed from BTCUSDT to ETHUSDT
   ```
3. Clear browser cache and reload
4. Verify backend `/data?symbol=BTCUSDT` and `/data?symbol=ETHUSDT` return different data

---

### Problem: Candles Too Far Apart

**Symptoms:**

- Only 3-6 candles visible
- Large gaps between candles
- Chart looks incomplete

**Solutions:**

1. Check backend logs for historical data fetch:
   ```
   ✅ Retrieved 200 candles for BTCUSDT
   ```
2. If not present, restart backend server
3. Manually trigger reload: `POST http://localhost:8000/data/reload_history`
4. Verify cache is populated: `http://localhost:8000/health`

---

### Problem: WebSocket Not Connecting

**Symptoms:**

- Red status indicator
- No live updates
- Console shows "WebSocket disconnected"

**Solutions:**

1. Verify backend is running on port 8000
2. Check backend logs for:
   ```
   INFO:     WebSocket client connected
   ```
3. Check firewall settings (allow port 8000)
4. Try using `ws://127.0.0.1:8000/ws/updates` instead of `localhost`
5. Disable browser extensions (AdBlock, etc.)

---

### Problem: Backend Won't Start

**Symptoms:**

- `python run.py` fails
- Import errors
- Port already in use

**Solutions:**

1. Ensure virtual environment is activated:
   ```bash
   venv\Scripts\Activate.ps1  # Windows
   source venv/bin/activate   # Linux/Mac
   ```
2. Reinstall dependencies:
   ```bash
   pip install -r requirements.txt --upgrade
   ```
3. Check if port 8000 is in use:
   ```bash
   # Windows:
   netstat -ano | findstr :8000
   # Kill process if needed:
   taskkill /PID <PID> /F
   ```
4. Check Python version:
   ```bash
   python --version  # Should be 3.8+
   ```

---

### Problem: Frontend Won't Start

**Symptoms:**

- `npm run dev` fails
- Module not found errors
- Port already in use

**Solutions:**

1. Delete `node_modules` and reinstall:
   ```bash
   rm -rf node_modules package-lock.json  # or Remove-Item on Windows
   npm install
   ```
2. Check Node.js version:
   ```bash
   node --version  # Should be 16+
   ```
3. Try a different port:
   ```bash
   npm run dev -- --port 5174
   ```
4. Clear Vite cache:
   ```bash
   rm -rf node_modules/.vite
   ```

---

## 🎯 Future Enhancements

### Potential Features to Add

- [ ] **Multi-Timeframe Support** - Add 5m, 15m, 1h, 4h, 1d candle intervals
- [ ] **More Trading Pairs** - Support for additional cryptocurrencies (SOL, ADA, DOT, etc.)
- [ ] **Alert System** - Price alerts, Z-score alerts, volume alerts
- [ ] **Data Export** - CSV/JSON export for candles and analytics
- [ ] **User Authentication** - Login system for personalized dashboards
- [ ] **Trade Execution** - Integrate with Binance API for automated trading
- [ ] **Backtesting Engine** - Historical strategy backtesting framework
- [ ] **Portfolio Tracking** - Multi-asset portfolio management
- [ ] **Mobile App** - React Native mobile application
- [ ] **Docker Deployment** - Containerized deployment with Docker Compose
- [ ] **Database Persistence** - PostgreSQL for long-term data storage
- [ ] **Notification System** - Email/SMS alerts for critical events

### Advanced Analytics

- [ ] **Kalman Filter** - Dynamic hedge ratio estimation
- [ ] **GARCH Modeling** - Volatility forecasting
- [ ] **Mean Reversion Strategies** - Automated pairs trading signals
- [ ] **Order Flow Analysis** - Bid/ask spread analysis
- [ ] **Market Microstructure** - Tick-level pattern recognition

---

## 📄 License

This project is developed as an internship task and is intended for educational and demonstration purposes.

**MIT License** - Feel free to use, modify, and distribute with attribution.

---

## 👨‍💻 About This Project

**Project Name:** CryptoFlex Analytics  
**Purpose:** Internship Technical Assessment  
**Development Period:** October - November 2025  
**Technologies Used:** Python, FastAPI, React, TypeScript, Binance API

---
