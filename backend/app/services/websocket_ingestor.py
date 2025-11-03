import asyncio
import json
import logging
import random
from typing import List
from datetime import datetime, timezone
from fastapi import WebSocket
from ..config import settings
from .cache_service import cache

logger = logging.getLogger("ingestor")

class WebSocketIngestor:
    """Simple WebSocket ingestor that can run a simulator or connect to Binance (optional).
    For this assignment we default to a simulator that generates ticks for configured symbols.
    """
    def __init__(self, storage):
        self.storage = storage
        self._task = None
        self._running = False
        self._clients: List[WebSocket] = []

    async def start(self):
        self._running = True
        loop = asyncio.get_event_loop()
        self._task = loop.create_task(self._run_simulator())

    async def stop(self):
        self._running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    async def register_ws(self, ws: WebSocket):
        self._clients.append(ws)
        logger.info("WebSocket client registered")

    async def unregister_ws(self, ws: WebSocket):
        if ws in self._clients:
            self._clients.remove(ws)
            logger.info("WebSocket client unregistered")

    def get_stats(self):
        """Get ingestor statistics"""
        return {
            "running": self._running,
            "connected_clients": len(self._clients),
            "symbols": settings.symbols_list
        }

    async def _broadcast(self, message: dict):
        if not self._clients:
            return
        to_remove = []
        for ws in self._clients:
            try:
                await ws.send_text(json.dumps(message, default=str))
            except Exception:
                to_remove.append(ws)
        for ws in to_remove:
            await self.unregister_ws(ws)

    async def _run_simulator(self):
        # simulator: for each symbol produce a tick every ~200-800ms
        symbols = settings.symbols_list  # Use the parsed list, not the raw string!
        # Start with more realistic crypto prices
        prices = {
            'btcusdt': 67500.0 + random.random() * 2000,  # BTC around $67-69k
            'ethusdt': 2450.0 + random.random() * 200     # ETH around $2450-2650
        }
        try:
            while self._running:
                for s in symbols:
                    # Enhanced random walk with realistic crypto volatility
                    if s.lower() == 'btcusdt':
                        # BTC volatility: larger price swings
                        change = random.gauss(0, 15.0)  # ~$15 std deviation per tick
                        prices[s] = max(65000, min(72000, prices[s] + change))  # $65k-$72k range
                    else:  # ETHUSDT
                        # ETH volatility: smaller price swings
                        change = random.gauss(0, 8.0)   # ~$8 std deviation per tick
                        prices[s] = max(2300, min(2700, prices[s] + change))   # $2300-$2700 range
                    price = round(prices[s], 2)
                    ts = datetime.now(timezone.utc)
                    # Log to console for testing
                    logger.info(f"📊 Generated tick: {s.upper()} @ {price} qty:{random.random():.4f}")
                    
                    # ✅ STORE IN CACHE for frontend
                    cache.add_tick(symbol=s.upper(), price=price, quantity=random.random(), timestamp=ts)
                    
                    # broadcast
                    await self._broadcast({"type": "tick", "symbol": s.upper(), "price": price, "timestamp": ts.isoformat()})
                    await asyncio.sleep(0.2)
                await asyncio.sleep(0.1)
        except asyncio.CancelledError:
            logger.info("Simulator cancelled")
