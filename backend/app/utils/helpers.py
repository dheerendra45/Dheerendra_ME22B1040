import logging
from datetime import datetime

logger = logging.getLogger("helpers")

def now_iso():
    return datetime.utcnow().isoformat() + "Z"
