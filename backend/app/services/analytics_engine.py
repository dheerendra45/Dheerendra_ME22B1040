import pandas as pd
import numpy as np
from statsmodels.tsa.stattools import adfuller
import statsmodels.api as sm
from typing import Optional, Tuple
import logging

logger = logging.getLogger("analytics")

class AnalyticsEngine:
    def __init__(self, storage):
        self.storage = storage

    def resample_ohlc(self, df: pd.DataFrame, rule: str = "1T") -> pd.DataFrame:
        if df.empty:
            return pd.DataFrame()
        ohlc = df["price"].resample(rule).ohlc()
        if "quantity" in df.columns:
            ohlc["volume"] = df["quantity"].resample(rule).sum()
        return ohlc.dropna()

    def price_stats(self, series: pd.Series) -> dict:
        return {
            "mean": float(series.mean()),
            "std": float(series.std()),
            "volatility": float(series.pct_change().std() * np.sqrt(252)) if len(series) > 1 else 0.0,
        }

    def hedge_ratio_ols(self, y: pd.Series, x: pd.Series) -> Tuple[Optional[float], sm.regression.linear_model.RegressionResultsWrapper]:
        # OLS y = a + b*x
        if y.empty or x.empty:
            return None, None
        x = sm.add_constant(x)
        model = sm.OLS(y, x).fit()
        # Get the second parameter (index 1 in the params)
        beta = float(model.params.iloc[1]) if hasattr(model.params, 'iloc') else float(list(model.params)[1])
        return beta, model

    def spread_and_zscore(self, y: pd.Series, x: pd.Series, hedge_ratio: float, window: int = 30) -> Tuple[pd.Series, pd.Series]:
        spread = y - hedge_ratio * x
        zscore = (spread - spread.rolling(window).mean()) / spread.rolling(window).std()
        return spread, zscore

    def rolling_correlation(self, a: pd.Series, b: pd.Series, window: int = 30) -> pd.Series:
        return a.rolling(window).corr(b)

    def adf_test(self, series: pd.Series) -> dict:
        if series.dropna().empty:
            return {"adf": None, "pvalue": None}
        res = adfuller(series.dropna(), maxlag=1)
        return {"adf": float(res[0]), "pvalue": float(res[1])}
