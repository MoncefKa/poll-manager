import logging
from fastapi import APIRouter, Depends, HTTPException
from typing import Dict, Any, List, cast
from schemas import EventCreate, EventFinalize
from dependencies import get_current_admin_user
from services.supabase_svc import (
    create_event,
    get_full_event_details,
    set_final_meeting_link,
    get_all_events,
    delete_event,
)
from services.msal_svc import msal_conn
import httpx

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("")
async def create_new_poll(
    payload: EventCreate,
    admin=Depends(get_current_admin_user),
):
    try:
        event = create_event(
            title=payload.title,
            description=payload.description,
            time_slots=[slot.model_dump(mode="json") for slot in payload.time_slots],
        )
        return event
    except Exception as e:
        logger.exception("create_new_poll failed")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{event_id}/finalize")
async def finalize_meeting(
    event_id: str,
    payload: EventFinalize,
    admin=Depends(get_current_admin_user),
):
    raw_event = get_full_event_details(event_id)

    if raw_event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    event_data = cast(Dict[str, Any], raw_event)
    slots = cast(List[Dict[str, Any]], event_data.get("time_slots", []))

    selected_slot = next(
        (s for s in slots if s.get("id") == payload.winning_time_slot_id),
        None,
    )

    if not selected_slot:
        raise HTTPException(status_code=400, detail="Invalid time slot ID")

    try:
        token = msal_conn()

        graph_url = f"https://graph.microsoft.com/v1.0/users/{settings.TEAMS_ORGANIZER_USER_ID}/onlineMeetings"
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

        body = {
            "startDateTime": selected_slot.get("start_time"),
            "endDateTime": selected_slot.get("end_time"),
            "subject": event_data.get("title", "Scheduled Meeting"),
        }

        async with httpx.AsyncClient() as client:
            resp = await client.post(graph_url, headers=headers, json=body)
            resp.raise_for_status()
            meeting_url = resp.json().get("joinWebUrl")

        updated_event = set_final_meeting_link(event_id, meeting_url)
        return updated_event

    except Exception as e:
        logger.exception("finalize_meeting failed")
        raise HTTPException(status_code=500, detail=f"Teams integration failed: {e}")


@router.get("/{event_id}")
async def get_poll(event_id: str):
    event = get_full_event_details(event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@router.get("")
async def list_polls(admin=Depends(get_current_admin_user)):
    try:
        events = get_all_events()
        return events
    except Exception as e:
        logger.exception("list_polls failed")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{event_id}")
async def remove_poll(
    event_id: str,
    admin=Depends(get_current_admin_user),
):
    try:
        existing_event = get_full_event_details(event_id)
        if not existing_event:
            raise HTTPException(status_code=404, detail="Event not found")
        delete_event(event_id)
        return {"status": "success", "message": f"Event {event_id} deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("remove_poll failed")
        raise HTTPException(status_code=500, detail=str(e))
