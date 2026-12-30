from datetime import date, datetime
from zoneinfo import ZoneInfo

MX_TZ = ZoneInfo('America/Mexico_City')

def today_mx() -> date:
    return datetime.now(MX_TZ).date()

def now_mx() -> datetime:
    return datetime.now(MX_TZ)