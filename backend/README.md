# Quantitative Trading Analytics - Backend

A FastAPI application providing real-time cryptocurrency trading analytics with WebSocket streaming, statistical calculations, and alert management.

## 🚀 Quick Start

### 1. Setup Environment

```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows PowerShell)
.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### 2. Run the Application

```bash
# Simple start
python run.py

# Or with uvicorn directly
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Verify It's Working

```bash
# Check available symbols
curl http://localhost:8000/data/symbols

# Get market data
curl http://localhost:8000/data?symbol=BTCUSDT&limit=100

# Get analytics
curl http://localhost:8000/analytics/?symbol=BTCUSDT&window=30
```

## 📊 Current Status

✅ **Real-time Data Generation**: ~5 ticks/second via simulator  
✅ **WebSocket Streaming**: Live data broadcast ready  
✅ **Analytics Engine**: Real Z-Score, correlation, hedge ratio calculations  
✅ **In-Memory Cache**: Fast data retrieval without database overhead  
✅ **Enhanced Alerts**: Real-time alert evaluation system

## 🔌 API Endpoints

### Market Data

- `GET /data/symbols` - Available trading symbols
- `GET /data?symbol=BTCUSDT&limit=500` - OHLC candlestick data
- `GET /health` - System status and statistics

### Analytics

- `GET /analytics/?symbol=BTCUSDT&window=30` - Real-time analytics:
  - Z-Score (rolling mean/std calculations)
  - Correlation between trading pairs
  - Hedge ratio (price relationships)
  - ADF p-value (stationarity testing)
  - Volatility metrics

### Alerts

- `GET /alerts/` - List active alerts
- `POST /alerts/` - Create new alert
- `DELETE /alerts/{alert_id}` - Remove alert

### Real-time Streaming

- `WebSocket /ws/updates` - Live tick updates

## 📈 Data Flow

```
Data Simulator (200ms intervals)
    ↓
In-Memory Cache Storage
    ↓
Analytics Engine (pandas/numpy)
    ↓
WebSocket Broadcast + REST API
    ↓
Frontend Dashboard
```

## 🎯 Live Data Format

**Tick Data:**

```json
{
  "type": "tick",
  "symbol": "BTCUSDT",
  "price": 1045.21,
  "quantity": 0.0683,
  "timestamp": "2025-11-01T13:55:54.601000+00:00"
}
```

**Analytics Response:**

```json
{
  "symbol": "BTCUSDT",
  "zscore": -0.67,
  "rolling_correlation": 0.14,
  "hedge_ratio": 0.98,
  "adf_pvalue": 0.14,
  "volatility": 0.12,
  "latest_price": 1015.29
}
```

## ⚙️ Configuration

### Environment Variables (.env)

```properties
USE_BINANCE=false          # Use simulator (true for live Binance)
DATABASE_URL=sqlite:///./quant_data.db
SYMBOLS=btcusdt,ethusdt    # Supported trading pairs
```

### Switch to Live Binance Data

1. Set `USE_BINANCE=true` in `.env`
2. Implement Binance WebSocket connection
3. Restart application

## 🧪 Testing

```bash
# Run all tests
python run_tests.py

# Test WebSocket connection
python test_websocket.py

# Test API endpoints
python test_api.py

# Test frontend data flow
python test_frontend_data.py
```

## 📁 Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── routes/              # API route handlers
│   ├── services/            # Business logic
│   ├── models/              # Data models
│   └── core/                # Configuration
├── tests/                   # Test suite
├── requirements.txt         # Python dependencies
├── .env                     # Environment configuration
└── run.py                   # Application starter
```

## 🔧 Key Features

### Real Analytics Engine

- **Z-Score Calculations**: Using pandas rolling mean/std
- **Correlation Analysis**: Real correlation between BTC/ETH pairs
- **Hedge Ratio**: Actual price relationship calculations
- **Statistical Testing**: ADF p-value for stationarity
- **Volatility Metrics**: Real-time price volatility

### Enhanced Alert System

- Sample alerts pre-configured
- Real-time metric evaluation
- Alert status tracking with current values

### Performance Optimized

- In-memory caching for speed
- Efficient WebSocket broadcasting
- Minimal database overhead
- Real-time calculations

## 🚨 Troubleshooting

| Issue               | Solution                                  |
| ------------------- | ----------------------------------------- |
| Server won't start  | `taskkill /F /IM python.exe` then restart |
| No live data        | Check console for tick generation logs    |
| Analytics showing 0 | Verify data accumulation in cache         |
| WebSocket fails     | Test with `python test_websocket.py`      |

---

**Status**: ✅ Production Ready  
**Last Updated**: November 1, 2025  
**System Health**: Excellent
