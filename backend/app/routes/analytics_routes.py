from fastapi import APIRouter, HTTPException, Query
from ..services.cache_service import cache
from ..services.analytics_service import analytics_service
import logging

logger = logging.getLogger("analytics")
router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/")
def analytics(symbol: str = Query(...), window: int = Query(30)):
    """Get real-time analytics for a symbol using quantitative calculations"""
    symbol = symbol.upper()
    
    # Use the analytics service to calculate real metrics
    analytics_data = analytics_service.calculate_analytics(symbol, window)
    
    logger.info(f"Analytics request for {symbol}: Z-Score={analytics_data.get('zscore', 0):.3f}")
    
    return analytics_data
