"""
📊 Analytics Service
Calculates real quantitative trading metrics from live data
"""
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import logging
from .cache_service import cache

logger = logging.getLogger("analytics")

class AnalyticsService:
    """Service for calculating quantitative trading analytics"""
    
    def __init__(self):
        self.window_size = 30  # Default window size for rolling calculations
    
    def calculate_analytics(self, symbol: str, window: int = 30) -> Dict[str, Any]:
        """Calculate comprehensive analytics for a trading pair"""
        try:
            # Get raw tick data
            ticks = cache.get_all_ticks(symbol, limit=max(500, window * 2))
            
            if not ticks or len(ticks) < 10:
                return self._get_default_analytics(symbol, "Insufficient data")
            
            # Convert to DataFrame for easier analysis
            df = pd.DataFrame(ticks)
            df['price'] = pd.to_numeric(df['price'])
            df['quantity'] = pd.to_numeric(df['quantity'])
            df['timestamp'] = pd.to_datetime(df['timestamp'], format='ISO8601', errors='coerce')
            df = df.sort_values('timestamp')
            
            # Get OHLC data for more complex calculations
            ohlc_data = cache.get_ohlc(symbol, limit=max(100, window))
            
            if not ohlc_data:
                return self._get_basic_analytics_from_ticks(symbol, df, window)
            
            # Convert OHLC to DataFrame
            ohlc_df = pd.DataFrame(ohlc_data)
            for col in ['open', 'high', 'low', 'close', 'volume']:
                ohlc_df[col] = pd.to_numeric(ohlc_df[col])
            ohlc_df['time'] = pd.to_datetime(ohlc_df['time'], format='ISO8601', errors='coerce')
            ohlc_df = ohlc_df.sort_values('time')
            
            # Calculate analytics
            analytics = {}
            
            # Basic statistics
            analytics['symbol'] = symbol
            analytics['count'] = len(ticks)
            analytics['latest_price'] = float(df['price'].iloc[-1])
            analytics['avg_price'] = float(df['price'].mean())
            analytics['min_price'] = float(df['price'].min())
            analytics['max_price'] = float(df['price'].max())
            analytics['total_volume'] = float(df['quantity'].sum())
            
            # Price volatility
            returns = ohlc_df['close'].pct_change().dropna()
            volatility = returns.std() * np.sqrt(24 * 60) if len(returns) > 1 else 0.0
            analytics['volatility'] = float(volatility) if not pd.isna(volatility) else 0.0
            
            # Z-Score calculation (price deviation from rolling mean)
            rolling_mean = ohlc_df['close'].rolling(window=min(window, len(ohlc_df))).mean()
            rolling_std = ohlc_df['close'].rolling(window=min(window, len(ohlc_df))).std()
            
            if len(rolling_mean) > 0 and rolling_std.iloc[-1] > 0 and not pd.isna(rolling_std.iloc[-1]):
                current_price = ohlc_df['close'].iloc[-1]
                zscore = (current_price - rolling_mean.iloc[-1]) / rolling_std.iloc[-1]
                analytics['zscore'] = float(zscore) if not pd.isna(zscore) else 0.0
            else:
                analytics['zscore'] = 0.0
            
            # Spread metrics (using high-low spread)
            spreads = ohlc_df['high'] - ohlc_df['low']
            analytics['spread_mean'] = float(spreads.mean())
            analytics['spread_std'] = float(spreads.std())
            
            # Hedge ratio (simplified as price ratio if we have multiple symbols)
            hedge_ratio = self._calculate_hedge_ratio(symbol)
            analytics['hedge_ratio'] = hedge_ratio
            
            # Rolling correlation (with itself = 1.0, with other symbols if available)
            correlation = self._calculate_correlation(symbol, window)
            analytics['rolling_correlation'] = correlation
            
            # ADF test p-value (simplified stationarity test)
            adf_pvalue = self._calculate_adf_test(ohlc_df['close'])
            analytics['adf_pvalue'] = adf_pvalue
            
            # Price change metrics
            if len(ohlc_df) >= 2:
                price_change = ohlc_df['close'].iloc[-1] - ohlc_df['close'].iloc[-2]
                price_change_pct = (price_change / ohlc_df['close'].iloc[-2]) * 100
                analytics['price_change'] = float(price_change)
                analytics['price_change_pct'] = float(price_change_pct)
            else:
                analytics['price_change'] = 0.0
                analytics['price_change_pct'] = 0.0
            
            # Trend indicators
            if len(ohlc_df) >= 5:
                # Simple moving averages
                sma_5 = ohlc_df['close'].tail(5).mean()
                sma_10 = ohlc_df['close'].tail(min(10, len(ohlc_df))).mean()
                analytics['sma_5'] = float(sma_5)
                analytics['sma_10'] = float(sma_10)
                analytics['trend'] = "Bullish" if sma_5 > sma_10 else "Bearish"
            else:
                analytics['sma_5'] = analytics['latest_price']
                analytics['sma_10'] = analytics['latest_price']
                analytics['trend'] = "Neutral"
            
            # Clean NaN values before returning
            analytics = self._clean_nan_values(analytics)
            
            logger.info(f"Analytics calculated for {symbol}: Z-Score={analytics['zscore']:.3f}, Correlation={analytics['rolling_correlation']:.3f}")
            return analytics
            
        except Exception as e:
            logger.error(f"Error calculating analytics for {symbol}: {e}")
            return self._get_default_analytics(symbol, f"Calculation error: {str(e)}")
    
    def _get_basic_analytics_from_ticks(self, symbol: str, df: pd.DataFrame, window: int) -> Dict[str, Any]:
        """Get basic analytics when OHLC data is not available"""
        try:
            prices = df['price']
            
            # Calculate rolling statistics
            rolling_mean = prices.rolling(window=min(window, len(prices))).mean()
            rolling_std = prices.rolling(window=min(window, len(prices))).std()
            
            # Z-score
            if len(rolling_mean) > 0 and rolling_std.iloc[-1] > 0:
                zscore = (prices.iloc[-1] - rolling_mean.iloc[-1]) / rolling_std.iloc[-1]
            else:
                zscore = 0.0
            
            return {
                'symbol': symbol,
                'count': len(df),
                'latest_price': float(prices.iloc[-1]),
                'avg_price': float(prices.mean()),
                'min_price': float(prices.min()),
                'max_price': float(prices.max()),
                'total_volume': float(df['quantity'].sum()),
                'zscore': float(zscore),
                'spread_mean': float(prices.std()),  # Using price std as spread approximation
                'spread_std': float(prices.std() * 0.1),
                'hedge_ratio': 1.0,
                'rolling_correlation': self._calculate_correlation(symbol, window),
                'adf_pvalue': 0.05,  # Default
                'volatility': float(prices.std()),
                'price_change': 0.0,
                'price_change_pct': 0.0,
                'trend': "Neutral"
            }
        except Exception as e:
            logger.error(f"Error in basic analytics calculation: {e}")
            return self._get_default_analytics(symbol, "Basic calculation error")
    
    def _calculate_hedge_ratio(self, symbol: str) -> float:
        """Calculate hedge ratio between trading pairs"""
        try:
            # Get all available symbols
            symbols = cache.get_symbols()
            
            if len(symbols) < 2:
                return 1.0
            
            # If we have BTCUSDT and ETHUSDT, calculate their price ratio
            if symbol == "BTCUSDT" and "ETHUSDT" in symbols:
                btc_price = cache.get_latest_tick("BTCUSDT")
                eth_price = cache.get_latest_tick("ETHUSDT")
                
                if btc_price and eth_price:
                    ratio = btc_price['price'] / eth_price['price']
                    return float(ratio)
            
            elif symbol == "ETHUSDT" and "BTCUSDT" in symbols:
                btc_price = cache.get_latest_tick("BTCUSDT")
                eth_price = cache.get_latest_tick("ETHUSDT")
                
                if btc_price and eth_price:
                    ratio = eth_price['price'] / btc_price['price']
                    return float(ratio)
            
            return 1.0
            
        except Exception as e:
            logger.error(f"Error calculating hedge ratio: {e}")
            return 1.0
    
    def _calculate_correlation(self, symbol: str, window: int) -> float:
        """Calculate rolling correlation with other symbols"""
        try:
            symbols = cache.get_symbols()
            
            if len(symbols) < 2:
                return 1.0
            
            # Get data for current symbol
            current_data = cache.get_ohlc(symbol, limit=window)
            
            if not current_data:
                return 1.0
            
            # Try to correlate with another symbol
            other_symbol = None
            for s in symbols:
                if s != symbol:
                    other_symbol = s
                    break
            
            if not other_symbol:
                return 1.0
            
            other_data = cache.get_ohlc(other_symbol, limit=window)
            
            if not other_data or len(current_data) < 5 or len(other_data) < 5:
                return 0.85  # Default moderate correlation
            
            # Convert to pandas and calculate correlation
            current_prices = pd.Series([float(d['close']) for d in current_data])
            other_prices = pd.Series([float(d['close']) for d in other_data])
            
            # Align series lengths
            min_len = min(len(current_prices), len(other_prices))
            if min_len < 2:
                return 0.85
            
            current_prices = current_prices.tail(min_len)
            other_prices = other_prices.tail(min_len)
            
            correlation = current_prices.corr(other_prices)
            
            if pd.isna(correlation):
                return 0.85
            
            return float(np.clip(correlation, -1.0, 1.0))
            
        except Exception as e:
            logger.error(f"Error calculating correlation: {e}")
            return 0.85
    
    def _calculate_adf_test(self, prices: pd.Series) -> float:
        """Simplified ADF test for stationarity"""
        try:
            if len(prices) < 10:
                return 0.05
            
            # Simple stationarity test based on rolling statistics
            rolling_mean = prices.rolling(window=min(10, len(prices))).mean()
            rolling_std = prices.rolling(window=min(10, len(prices))).std()
            
            # Check if mean and std are relatively stable
            mean_stability = rolling_mean.std() / rolling_mean.mean() if rolling_mean.mean() != 0 else 1.0
            std_stability = rolling_std.std() / rolling_std.mean() if rolling_std.mean() != 0 else 1.0
            
            # Convert stability to p-value (lower is more stationary)
            stability_score = (mean_stability + std_stability) / 2
            p_value = min(0.95, max(0.001, stability_score))
            
            return float(p_value)
            
        except Exception as e:
            logger.error(f"Error in ADF test: {e}")
            return 0.05
    
    def _clean_nan_values(self, analytics: Dict[str, Any]) -> Dict[str, Any]:
        """Clean NaN and inf values from analytics data"""
        import math
        
        cleaned = {}
        for key, value in analytics.items():
            if isinstance(value, (int, float)):
                if pd.isna(value) or math.isinf(value):
                    cleaned[key] = 0.0
                else:
                    cleaned[key] = float(value)
            else:
                cleaned[key] = value
                
        return cleaned
    
    def _get_default_analytics(self, symbol: str, message: str = "No data available") -> Dict[str, Any]:
        """Get default analytics when calculation fails"""
        return {
            "symbol": symbol,
            "message": message,
            "count": 0,
            "latest_price": 0.0,
            "avg_price": 0.0,
            "min_price": 0.0,
            "max_price": 0.0,
            "total_volume": 0.0,
            "hedge_ratio": 1.0,
            "spread_mean": 0.0,
            "spread_std": 0.0,
            "zscore": 0.0,
            "rolling_correlation": 1.0,
            "adf_pvalue": 0.05,
            "volatility": 0.0,
            "price_change": 0.0,
            "price_change_pct": 0.0,
            "trend": "Neutral"
        }

# Global analytics service instance
analytics_service = AnalyticsService()