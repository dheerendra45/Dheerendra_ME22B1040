"""
Binance REST API Service - Fetch Historical Candle Data
Fetches historical OHLC klines from Binance to populate initial chart
"""
import requests
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta

logger = logging.getLogger("binance_api")


class BinanceAPIService:
    """Service to fetch historical klines from Binance REST API"""
    
    BASE_URL = "https://api.binance.com/api/v3"
    
    @staticmethod
    def get_historical_klines(
        symbol: str,
        interval: str = "1m",
        limit: int = 500,
        start_time: Optional[int] = None,
        end_time: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """
        Fetch historical klines from Binance
        
        Args:
            symbol: Trading pair (e.g., "BTCUSDT")
            interval: Timeframe - "1m", "3m", "5m", "15m", "30m", "1h", "4h", "1d"
            limit: Number of candles (max 1000)
            start_time: Start timestamp in milliseconds
            end_time: End timestamp in milliseconds
            
        Returns:
            List of OHLC candles
        """
        try:
            symbol = symbol.upper()
            
            # Build request parameters
            params = {
                "symbol": symbol,
                "interval": interval,
                "limit": min(limit, 1000)  # Binance max is 1000
            }
            
            if start_time:
                params["startTime"] = start_time
            if end_time:
                params["endTime"] = end_time
            
            logger.info(f"📊 Fetching {limit} {interval} klines for {symbol} from Binance API")
            
            # Make request to Binance
            response = requests.get(
                f"{BinanceAPIService.BASE_URL}/klines",
                params=params,
                timeout=10
            )
            
            response.raise_for_status()
            
            # Parse response
            klines_raw = response.json()
            
            # Convert to our format
            candles = []
            for kline in klines_raw:
                # Binance kline format: [timestamp, open, high, low, close, volume, ...]
                candles.append({
                    "time": datetime.fromtimestamp(kline[0] / 1000, tz=timezone.utc).isoformat(),
                    "open": float(kline[1]),
                    "high": float(kline[2]),
                    "low": float(kline[3]),
                    "close": float(kline[4]),
                    "volume": float(kline[5]),
                    "is_live": False  # Historical data
                })
            
            logger.info(f"✅ Retrieved {len(candles)} candles from Binance API")
            
            return candles
            
        except requests.exceptions.RequestException as e:
            logger.error(f"❌ Error fetching klines from Binance: {e}")
            return []
        except Exception as e:
            logger.error(f"❌ Unexpected error in get_historical_klines: {e}", exc_info=True)
            return []
    
    @staticmethod
    def get_recent_klines(symbol: str, interval: str = "1m", minutes_back: int = 60) -> List[Dict[str, Any]]:
        """
        Fetch recent klines for the last N minutes
        
        Args:
            symbol: Trading pair
            interval: Timeframe
            minutes_back: How many minutes of history to fetch
            
        Returns:
            List of OHLC candles
        """
        end_time = int(datetime.now(timezone.utc).timestamp() * 1000)
        start_time = end_time - (minutes_back * 60 * 1000)
        
        return BinanceAPIService.get_historical_klines(
            symbol=symbol,
            interval=interval,
            limit=minutes_back,
            start_time=start_time,
            end_time=end_time
        )
    
    @staticmethod
    def populate_cache_with_history(cache_service, symbol: str, interval: str = "1m", candles_count: int = 100):
        """
        Populate cache service with historical candles from Binance
        
        Args:
            cache_service: CacheService instance
            symbol: Trading pair
            interval: Timeframe
            candles_count: Number of historical candles to fetch
        """
        try:
            logger.info(f"🔄 Populating cache with {candles_count} historical candles for {symbol}")
            
            # Fetch historical klines
            candles = BinanceAPIService.get_historical_klines(
                symbol=symbol,
                interval=interval,
                limit=candles_count
            )
            
            if not candles:
                logger.warning(f"⚠️  No historical candles retrieved for {symbol}")
                return False
            
            # Add to cache as completed candles
            with cache_service.lock:
                if symbol not in cache_service.completed_candles:
                    cache_service.completed_candles[symbol] = []
                
                # Add all historical candles (mark as not live)
                for candle in candles[:-1]:  # All except last
                    candle["is_live"] = False
                    cache_service.completed_candles[symbol].append(candle)
                
                # Last candle becomes the current forming candle
                if len(candles) > 0:
                    last_candle = candles[-1].copy()
                    last_candle["is_live"] = True
                    last_candle["tick_count"] = 0
                    cache_service.current_candles[symbol] = last_candle
                
                # Keep only last 500
                if len(cache_service.completed_candles[symbol]) > 500:
                    cache_service.completed_candles[symbol] = cache_service.completed_candles[symbol][-500:]
            
            logger.info(f"✅ Successfully populated {len(candles)} candles for {symbol}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Error populating cache with history: {e}", exc_info=True)
            return False


# Singleton instance
binance_api = BinanceAPIService()
