from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from ..config import settings
from ..models.tick_data import Base, Tick
import logging
from contextlib import contextmanager

logger = logging.getLogger("storage")

# SQLite needs check_same_thread=False, MySQL doesn't
connect_args = {}
if "sqlite" in settings.DATABASE_URL:
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# create tables
Base.metadata.create_all(bind=engine)

class StorageService:
    def __init__(self):
        self._Session = SessionLocal

    @contextmanager
    def session(self):
        s = self._Session()
        try:
            yield s
            s.commit()
        except Exception as e:
            s.rollback()
            logger.exception("DB session error")
            raise
        finally:
            s.close()

    def insert_tick(self, symbol: str, price: float, quantity: float | None = None, timestamp=None):
        with self.session() as s:
            t = Tick(symbol=symbol, price=price, quantity=quantity, timestamp=timestamp)
            s.add(t)
            s.flush()
            logger.debug(f"Inserted tick {t.id} {symbol} {price}")
            return t

    def get_ticks(self, symbol: str, limit: int = 1000):
        with self.session() as s:
            rows = s.query(Tick).filter(Tick.symbol == symbol).order_by(Tick.timestamp.desc()).limit(limit).all()
            # Detach and convert to dicts before session closes
            return [{
                "id": r.id,
                "symbol": r.symbol,
                "price": r.price,
                "quantity": r.quantity,
                "timestamp": r.timestamp
            } for r in rows]

    def get_ticks_df(self, symbol: str, limit: int = 10000):
        # helper that returns pandas DataFrame of recent ticks
        import pandas as pd
        rows = self.get_ticks(symbol, limit)
        if not rows:
            return pd.DataFrame()
        # rows are already dicts, just reverse them
        data = list(reversed(rows))
        df = pd.DataFrame(data)
        df.set_index("timestamp", inplace=True)
        return df
