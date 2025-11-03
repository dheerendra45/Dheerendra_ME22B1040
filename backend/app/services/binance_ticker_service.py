"""
🎯 Binance 24-Hour Ticker Service
Fetches real 24-hour statistics from Binance API
"""
import requests
import logging
from typing import Dict, Any
from datetime import datetime

logger = logging.getLogger("binance_ticker")

class BinanceTickerService:
    """Service for fetching 24-hour ticker statistics from Binance"""
    
    def __init__(self):
        self.base_url = "https://api.binance.com/api/v3"
        
    def get_24h_ticker(self, symbol: str) -> Dict[str, Any]:
        """Get 24-hour ticker statistics from Binance"""
        try:
            url = f"{self.base_url}/ticker/24hr"
            params = {"symbol": symbol.upper()}
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            # Parse and format the data
            ticker = {
                "symbol": data["symbol"],
                "price_change": float(data["priceChange"]),
                "price_change_percent": float(data["priceChangePercent"]),
                "weighted_avg_price": float(data["weightedAvgPrice"]),
                "prev_close_price": float(data["prevClosePrice"]),
                "last_price": float(data["lastPrice"]),
                "last_qty": float(data["lastQty"]),
                "bid_price": float(data["bidPrice"]),
                "ask_price": float(data["askPrice"]),
                "open_price": float(data["openPrice"]),
                "high_price": float(data["highPrice"]),
                "low_price": float(data["lowPrice"]),
                "volume": float(data["volume"]),
                "quote_volume": float(data["quoteVolume"]),
                "open_time": datetime.fromtimestamp(data["openTime"] / 1000),
                "close_time": datetime.fromtimestamp(data["closeTime"] / 1000),
                "first_id": data["firstId"],
                "last_id": data["lastId"],
                "count": data["count"]
            }
            
            return ticker
            
        except Exception as e:
            logger.error(f"Error fetching 24h ticker for {symbol}: {e}")
            return {
                "symbol": symbol,
                "price_change": 0.0,
                "price_change_percent": 0.0,
                "high_price": 0.0,
                "low_price": 0.0,
                "volume": 0.0,
                "last_price": 0.0,
                "error": str(e)
            }

# Global instance
ticker_service = BinanceTickerService()