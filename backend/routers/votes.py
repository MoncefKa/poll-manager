from fastapi import APIRouter, HTTPException
from schemas import VoterCreate
from services.supabase_svc import record_vote

router = APIRouter(prefix="/api/votes", tags=["votes"])

@router.post("")
async def submit_vote(payload: VoterCreate):
    """Public: Record a user's availability for a specific slot."""
    try:
        vote = record_vote(
            time_slot_id=payload.time_slot_id,
            voter_name=payload.voter_name,
            is_available=payload.is_available
        )
        return vote
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))