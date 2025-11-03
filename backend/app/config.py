from pydantic_settings import BaseSettings
from pydantic import ConfigDict, field_validator

class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env")
    
    # Database Configuration
    # SQLite: "sqlite:///./quant_data.db"
    # MySQL: "mysql+pymysql://user:password@localhost:3306/quant_db"
    DATABASE_URL: str = "sqlite:///./quant_data.db"
    
    # Binance WebSocket Configuration
    BINANCE_WS_URL: str = "wss://stream.binance.com:9443/ws"
    USE_BINANCE: bool = False  # Set to True to use live Binance data
    
    # Trading Symbols (CSV format: btcusdt,ethusdt)
    SYMBOLS: str = "btcusdt,ethusdt"
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    # Binance Ingestor Settings
    BINANCE_STREAM_TYPE: str = "trade"  # "trade", "klines", "depth"
    BINANCE_MAX_RETRIES: int = 10
    BINANCE_INITIAL_BACKOFF: float = 1.0
    BINANCE_MAX_BACKOFF: float = 60.0
    
    @property
    def symbols_list(self) -> list[str]:
        """Get symbols as list"""
        return [s.strip().lower() for s in self.SYMBOLS.split(",")]

settings = Settings()
