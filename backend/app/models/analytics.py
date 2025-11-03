from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class OHLC(BaseModel):
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: Optional[float] = None

class AnalyticsResult(BaseModel):
    symbol: str
    hedge_ratio: Optional[float]
    spread_mean: Optional[float]
    spread_std: Optional[float]
    zscore: Optional[float]
    rolling_correlation: Optional[float]
    adf_pvalue: Optional[float]

class SymbolList(BaseModel):
    symbols: List[str]
