from fastapi import APIRouter, HTTPException, Query
from typing import List
from ..services.cache_service import cache
import logging

logger = logging.getLogger("data_routes")
router = APIRouter(prefix="/data", tags=["data"])

@router.get("/symbols")
def get_symbols():
    """Get all available symbols with data"""
    symbols = cache.get_symbols()
    if not symbols:
        # Return configured symbols even if no data yet
        return {"symbols": ["BTCUSDT", "ETHUSDT"]}
    return {"symbols": sorted(symbols)}

@router.get("/")
def get_data(symbol: str = Query(...), limit: int = Query(100), timeframe: str = Query("1m")):
    """Get OHLC candles from cache or Binance API if cache is empty"""
    symbol = symbol.upper()
    
    # Get OHLC data from cache
    ohlc_data = cache.get_ohlc(symbol, limit=limit)
    
    # If no data in cache, try to fetch from Binance API
    if not ohlc_data or len(ohlc_data) < 10:
        logger.info(f"📊 Cache empty, fetching from Binance API for {symbol}")
        from ..services.binance_api_service import binance_api
        
        # Fetch historical data
        ohlc_data = binance_api.get_historical_klines(
            symbol=symbol,
            interval=timeframe,
            limit=limit
        )
        
        if ohlc_data:
            # Store in cache for future requests
            with cache.lock:
                if symbol not in cache.completed_candles:
                    cache.completed_candles[symbol] = []
                
                # Add all candles except last
                for candle in ohlc_data[:-1]:
                    candle["is_live"] = False
                    cache.completed_candles[symbol].append(candle)
                
                # Last candle is current
                if len(ohlc_data) > 0:
                    cache.current_candles[symbol] = ohlc_data[-1]
                    cache.current_candles[symbol]["is_live"] = True
                
                # Keep only last 500
                cache.completed_candles[symbol] = cache.completed_candles[symbol][-500:]
            
            logger.info(f"✅ Loaded {len(ohlc_data)} candles from Binance API")
    
    if not ohlc_data:
        return {
            "symbol": symbol,
            "message": "No data available yet",
            "candles": []
        }
    
    return {
        "symbol": symbol,
        "candles": ohlc_data
    }

@router.get("/ticks")
def get_latest_ticks(symbol: str = Query(...), limit: int = Query(100)):
    """Get latest raw ticks from cache"""
    symbol = symbol.upper()
    
    ticks = cache.get_all_ticks(symbol, limit=limit)
    
    if not ticks:
        return {
            "symbol": symbol,
            "message": "No data available yet",
            "ticks": []
        }
    
    return {
        "symbol": symbol,
        "count": len(ticks),
        "ticks": ticks
    }

@router.get("/latest")
def get_latest_tick(symbol: str = Query(...)):
    """Get the very latest tick for a symbol"""
    symbol = symbol.upper()
    
    tick = cache.get_latest_tick(symbol)
    
    if not tick:
        return {
            "symbol": symbol,
            "message": "No data available yet",
            "tick": None
        }
    
    return {
        "symbol": symbol,
        "tick": tick
    }

@router.get("/stats")
def get_stats(symbol: str = Query(...)):
    """Get statistics for a symbol"""
    symbol = symbol.upper()
    
    stats = cache.get_stats(symbol)
    
    return stats

@router.get("/ticker24h")
def get_24h_ticker(symbol: str = Query(...)):
    """Get 24-hour ticker statistics from Binance"""
    from ..services.binance_ticker_service import ticker_service
    
    symbol = symbol.upper()
    ticker = ticker_service.get_24h_ticker(symbol)
    
    return {
        "symbol": ticker["symbol"],
        "price_change": ticker["price_change"],
        "price_change_percent": ticker["price_change_percent"],
        "high_price": ticker["high_price"],
        "low_price": ticker["low_price"],
        "volume": ticker["volume"],
        "last_price": ticker["last_price"],
        "open_price": ticker.get("open_price", 0.0)
    }

@router.post("/reload_history")
def reload_historical_data(symbol: str = Query(...), candles_count: int = Query(200)):
    """Force reload historical data from Binance API"""
    from ..services.binance_api_service import binance_api
    
    symbol = symbol.upper()
    logger.info(f"🔄 Manual reload requested for {symbol}")
    
    # Clear existing cache
    with cache.lock:
        if symbol in cache.completed_candles:
            cache.completed_candles[symbol] = []
        if symbol in cache.current_candles:
            del cache.current_candles[symbol]
    
    # Reload from Binance API
    success = binance_api.populate_cache_with_history(
        cache_service=cache,
        symbol=symbol,
        interval="1m",
        candles_count=candles_count
    )
    
    if success:
        candles = cache.get_ohlc(symbol, limit=10)
        return {
            "status": "success",
            "symbol": symbol,
            "candles_loaded": len(candles),
            "message": f"Successfully reloaded {len(candles)} candles from Binance API"
        }
    else:
        return {
            "status": "error",
            "symbol": symbol,
            "message": "Failed to reload historical data"
        }
