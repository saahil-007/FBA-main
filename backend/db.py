import os
import socket
import uuid
from datetime import datetime, date
from decimal import Decimal
from typing import Any, Dict, List, Optional, Sequence
from urllib.parse import urlparse
import requests
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool


def _serialize_value(val: Any) -> Any:
    if isinstance(val, uuid.UUID):
        return str(val)
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    if isinstance(val, Decimal):
        return float(val)
    return val


def serialize_row(row: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if row is None:
        return None
    return {k: _serialize_value(v) for k, v in row.items()}


def serialize_rows(rows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [serialize_row(r) for r in rows if r is not None]


class Database:
    def __init__(self, dsn: str):
        self.dsn = dsn
        self.pool = ConnectionPool(
            conninfo=dsn,
            min_size=1,
            max_size=10,
            open=True,
            kwargs={"row_factory": dict_row, "autocommit": True},
            check=ConnectionPool.check_connection,
        )

    def fetch_all(self, query: str, params: Optional[Sequence[Any]] = None) -> List[Dict[str, Any]]:
        with self.pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query, params)
                return serialize_rows(cur.fetchall())

    def fetch_one(self, query: str, params: Optional[Sequence[Any]] = None) -> Optional[Dict[str, Any]]:
        with self.pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query, params)
                return serialize_row(cur.fetchone())

    def execute(self, query: str, params: Optional[Sequence[Any]] = None) -> int:
        with self.pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query, params)
                return cur.rowcount

    def execute_returning(self, query: str, params: Optional[Sequence[Any]] = None) -> Optional[Dict[str, Any]]:
        with self.pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query, params)
                return serialize_row(cur.fetchone())

    def close(self):
        self.pool.close()


def _resolve_dsn_hostaddr(dsn: str) -> str:
    """If local DNS fails to resolve the Neon host, fall back to Google DoH."""
    try:
        parsed = urlparse(dsn)
        host = parsed.hostname
        if not host:
            return dsn
        try:
            socket.getaddrinfo(host, parsed.port or 5432)
            return dsn
        except socket.gaierror:
            resp = requests.get(f"https://dns.google/resolve?name={host}&type=A", timeout=5)
            answers = resp.json().get("Answer", [])
            for ans in answers:
                if ans.get("type") == 1 and ans.get("data"):
                    sep = "&" if "?" in dsn else "?"
                    return f"{dsn}{sep}hostaddr={ans['data']}"
    except Exception:
        pass
    return dsn


def create_db_from_env() -> Database:
    dsn = os.environ.get("DATABASE_URL") or os.environ.get("DATABASE_URL_POOLED")
    if not dsn:
        raise RuntimeError("Missing DATABASE_URL or DATABASE_URL_POOLED in environment variables.")
    return Database(_resolve_dsn_hostaddr(dsn))
