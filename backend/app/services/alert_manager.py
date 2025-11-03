import logging
from typing import List, Dict, Any
from pydantic import BaseModel

logger = logging.getLogger("alerts")

class AlertRule(BaseModel):
    id: int | None = None
    symbol: str
    metric: str  # e.g., 'zscore'
    op: str  # '>' or '<'
    threshold: float
    active: bool = True

class AlertManager:
    def __init__(self):
        self._alerts: List[AlertRule] = []
        self._next_id = 1

    def add_alert(self, alert: AlertRule) -> AlertRule:
        alert.id = self._next_id
        self._next_id += 1
        self._alerts.append(alert)
        logger.info(f"Added alert rule {alert}")
        return alert

    def get_active(self) -> List[AlertRule]:
        return [a for a in self._alerts if a.active]

    def evaluate(self, metrics: Dict[str, Any]):
        # metrics: dict with keys like 'symbol', 'zscore', etc.
        triggered = []
        for a in self.get_active():
            val = metrics.get(a.metric)
            if val is None:
                continue
            if a.op == ">" and val > a.threshold:
                triggered.append(a)
            if a.op == "<" and val < a.threshold:
                triggered.append(a)
        return triggered
