from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from .routes import data_routes, analytics_routes, alert_routes
from .services.websocket_ingestor import WebSocketIngestor
from .services.binance_websocket_ingestor import (
    BinanceWebSocketIngestor,
    BinanceWebSocketConfig,
)
from .services.storage_service import StorageService
from .services.cache_service import cache
from .config import settings
import logging
import asyncio

logger = logging.getLogger("quant_backend")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

app = FastAPI(title="Quantitative Trading Analytics")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# include routes
app.include_router(data_routes.router)
app.include_router(analytics_routes.router)
app.include_router(alert_routes.router)

# global services
storage = StorageService()

# Choose ingestor based on settings
if settings.USE_BINANCE:
    logger.info("⚡ Using Binance Live WebSocket Ingestor")
    
    # Store WebSocket clients for broadcasting
    websocket_clients = []
    
    # Create SYNCHRONOUS callback for broadcasting to WebSocket clients
    def on_tick_callback(tick_data):
        """Broadcast tick data + LIVE CANDLE updates to all connected clients"""
        # Get the current forming candle (LIVE UPDATE!) from cache
        symbol = tick_data["symbol"]
        live_candle = None
        if symbol in cache.current_candles:
            live_candle = cache.current_candles[symbol].copy()
        
        # Convert to JSON-serializable format
        message = {
            "type": "tick",
            "symbol": tick_data["symbol"],
            "price": tick_data["price"],
            "quantity": tick_data["quantity"],
            "timestamp": tick_data["timestamp"],
            "live_candle": live_candle  # Include current forming candle!
        }
        
        # Broadcast to all connected WebSocket clients (async-safe)
        import json
        message_str = json.dumps(message, default=str)
        
        # Schedule async broadcast for each client
        for ws in websocket_clients[:]:  # Copy list to avoid modification during iteration
            try:
                # Create task to send message asynchronously
                asyncio.create_task(ws.send_text(message_str))
            except Exception as e:
                logger.debug(f"Error scheduling broadcast: {e}")
    
    # Binance ingestor configuration
    binance_config = BinanceWebSocketConfig(
        symbols=settings.symbols_list,
        stream_type=settings.BINANCE_STREAM_TYPE,
        max_retries=settings.BINANCE_MAX_RETRIES,
        initial_backoff=settings.BINANCE_INITIAL_BACKOFF,
        max_backoff=settings.BINANCE_MAX_BACKOFF,
    )
    
    # Create Binance ingestor (runs in background thread)
    binance_ingestor = BinanceWebSocketIngestor(
        config=binance_config,
        storage_service=storage,
        on_tick=on_tick_callback,  # Use the callback for broadcasting
    )
    
    # Wrapper class to make Binance ingestor compatible with async WebSocket manager
    class BinanceIngestorWrapper:
        def __init__(self, binance_ingestor, clients_list):
            self.binance_ingestor = binance_ingestor
            self._clients = clients_list  # Reference to shared list
        
        async def start(self):
            """Start Binance ingestor"""
            self.binance_ingestor.start()
        
        async def stop(self):
            """Stop Binance ingestor"""
            self.binance_ingestor.stop()
        
        async def register_ws(self, ws: WebSocket):
            """Register WebSocket client for broadcasting"""
            self._clients.append(ws)
            logger.info(f"✅ WebSocket client registered (total: {len(self._clients)})")
        
        async def unregister_ws(self, ws: WebSocket):
            """Unregister WebSocket client"""
            if ws in self._clients:
                self._clients.remove(ws)
                logger.info(f"❌ WebSocket client unregistered (remaining: {len(self._clients)})")
        
        def get_stats(self):
            """Get ingestor statistics"""
            stats = self.binance_ingestor.get_stats()
            stats["connected_ws_clients"] = len(self._clients)
            return stats
    
    ingestor = BinanceIngestorWrapper(binance_ingestor, websocket_clients)
else:
    logger.info("🎮 Using Data Simulator")
    ingestor = WebSocketIngestor(storage=storage)


@app.on_event("startup")
async def startup_event():
    """Startup event - initialize ingestor and populate historical data"""
    app.state.ingestor = ingestor
    
    # Populate cache with historical candles from Binance API
    if settings.USE_BINANCE:
        logger.info("📊 Fetching historical candles from Binance API...")
        from .services.binance_api_service import binance_api
        
        for symbol in settings.symbols_list:
            success = binance_api.populate_cache_with_history(
                cache_service=cache,
                symbol=symbol.upper(),
                interval="1m",
                candles_count=200  # Get 200 candles (3+ hours of history)
            )
            if success:
                logger.info(f"✅ Historical data loaded for {symbol.upper()}")
            else:
                logger.warning(f"⚠️  Could not load historical data for {symbol.upper()}")
    
    # Start WebSocket ingestor
    await ingestor.start()
    logger.info("✅ Application startup complete")


@app.on_event("shutdown")
async def shutdown_event():
    """Shutdown event - cleanup ingestor"""
    logger.info("Shutting down ingestor...")
    await ingestor.stop()
    logger.info("✅ Application shutdown complete")


# WebSocket endpoint for pushing live updates to frontend
@app.websocket("/ws/updates")
async def websocket_updates(ws: WebSocket):
    """WebSocket endpoint for real-time tick updates"""
    await ws.accept()
    try:
        await app.state.ingestor.register_ws(ws)
        while True:
            # Keep connection alive
            await ws.receive_text()
    except WebSocketDisconnect:
        await app.state.ingestor.unregister_ws(ws)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await app.state.ingestor.unregister_ws(ws)
        except:
            pass


@app.get("/health")
def health_check():
    """Health check endpoint"""
    cache_stats = cache.get_size()
    
    return {
        "status": "healthy",
        "cache": {
            "symbols": cache.get_symbols(),
            "ticks_per_symbol": cache_stats,
            "total_cached_ticks": sum(cache_stats.values())
        },
        "ingestor": app.state.ingestor.get_stats() if hasattr(app.state.ingestor, "get_stats") else "N/A"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
