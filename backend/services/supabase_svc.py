

import logging
from config import settings
from supabase import Client, create_client
from typing import Dict, List, Any, cast, Optional

logger = logging.getLogger(__name__)

supabase_conn: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_PUBLISHABLE)
supabase_admin: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SECRET)


def _coerce_list(value: Any) -> List[Dict[str, Any]]:
    if value is None:
        return []
    if isinstance(value, dict):
        return [value]
    if isinstance(value, list):
        return [item for item in value if isinstance(item, dict)]
    return []


def _normalize_event(event: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Ensure nested arrays from PostgREST embeds are never null."""
    if event is None:
        return None
    slots = _coerce_list(event.get("time_slots"))
    for slot in slots:
        slot["votes"] = _coerce_list(slot.get("votes"))
    event["time_slots"] = slots
    return event


def _first(data: Any, what: str) -> Dict[str, Any]:
    """Return data[0] or raise ValueError if empty. Prevents silent IndexError on failed writes."""
    if not data:
        raise ValueError(f"{what} returned no data")
    return data[0]


def create_event(title: str, description: Optional[str], time_slots: List[Dict[str, str]]):
    """
    Insert an Event and its time_slots atomically-ish.
    Raises ValueError if either insert fails. If time_slots insert raises,
    the orphaned Event row is deleted before re-raising.
    """
    event_payload = {"title": title, "description": description}
    event_res = supabase_admin.table("Events").insert(event_payload).execute()
    event_id = cast(dict[str, Any], _first(event_res.data, "Event insert"))["id"]

    timeslot_payload = [
        {"eventId": event_id, "start_time": slot["start_time"], "end_time": slot["end_time"]}
        for slot in time_slots
    ]
    try:
        supabase_admin.table("time_slots").insert(timeslot_payload).execute()
    except Exception:
        supabase_admin.table("Events").delete().eq("id", event_id).execute()
        raise

    return get_full_event_details(event_id)


def record_vote(time_slot_id: str, voter_name: str, is_available: bool):
    """
    Insert a vote row. Raises ValueError if the insert returns no data
    """
    votes_payload = {
        "time_slots_id": time_slot_id,
        "voter_name": voter_name,
        "is_available": is_available,
    }
    voter_res = supabase_admin.table("votes").insert(votes_payload).execute()
    return _first(voter_res.data, "Vote insert")


def get_full_event_details(event_id: str):
    response = (
        supabase_admin.table("Events")
        .select("*, time_slots(*, votes(*))")
        .eq("id", event_id)
        .execute()
    )
    return _normalize_event(cast(Dict[str, Any], response.data[0])) if response.data else None


def set_final_meeting_link(event_id: str, teams_link: str):
    """
    Persist the Teams join URL, then return the full event shape (with embedded
    time_slots and votes) so callers get the same structure as get_full_event_details.
    """
    response = (
        supabase_admin.table("Events")
        .update({"final_meeting_link": teams_link})
        .eq("id", event_id)
        .execute()
    )
    _first(response.data, "Event update")
    return get_full_event_details(event_id)


def get_all_events() -> List[Any]:
    response = (
        supabase_admin.table("Events")
        .select("*, time_slots(*, votes(*))")
        .order("created_at", desc=True)
        .execute()
    )
    return [_normalize_event(cast(Dict[str, Any], event)) for event in (response.data or [])]


def delete_event(event_id: str) -> None:
    """
    Delete an Event by ID. Relies on ON DELETE CASCADE on time_slots and votes
    """
    supabase_admin.table("Events").delete().eq("id", event_id).execute()
