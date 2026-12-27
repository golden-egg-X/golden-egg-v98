"""GOLDEN EGG demo API.

This module intentionally remains a single-process demo. It is NOT suitable for
production accounts: replace in-memory state with PostgreSQL transactions and
verified Telegram initData authentication before public deployment.
"""
from datetime import datetime, timezone
from threading import Lock
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="GOLDEN EGG API",
    version="0.2.0",
    description="Virtual-only demo API. GOLD and XP have no cash value.",
)

origins = [item.strip() for item in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# DEMO ONLY: one shared in-memory profile for the entire process.
# This is deliberately not represented as real per-user persistence.
demo_profile = {"username": "Guest", "gold": 1200, "xp": 80, "level": 1, "referrals": 0}
_last_egg_date: str | None = None
_state_lock = Lock()


class EggReward(BaseModel):
    gold: int
    xp: int


@app.get("/health")
def health():
    return {
        "status": "ok",
        "mode": "demo",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/me")
def me():
    with _state_lock:
        return {**demo_profile}


@app.post("/api/game/open-egg")
def open_egg():
    """Grant one fixed virtual reward per UTC day in this demo process."""
    global _last_egg_date
    today = datetime.now(timezone.utc).date().isoformat()

    with _state_lock:
        if _last_egg_date == today:
            raise HTTPException(
                status_code=409,
                detail="Bugungi bepul tuxum allaqachon ochilgan. Ertaga qayta urinib ko‘ring.",
            )

        reward = EggReward(gold=50, xp=10)
        demo_profile["gold"] += reward.gold
        demo_profile["xp"] += reward.xp
        demo_profile["level"] = 1 + demo_profile["xp"] // 100
        _last_egg_date = today
        return {"reward": reward.model_dump(), "profile": {**demo_profile}, "demo": True}


@app.get("/api/config")
def config():
    return {
        "brand": "GOLDEN EGG",
        "powered_by": "XKM",
        "blockchain": "TON",
        "target_total_supply": 500_000_000,
        "jetton_master_address": None,
        "token_status": "not_deployed_or_verified",
        "economy": {
            "GOLD": "virtual_only",
            "XP": "progression_only",
            "XKM": "on_chain_token_placeholder",
        },
    }
