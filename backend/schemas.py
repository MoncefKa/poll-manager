from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime



class TimeSlotCreate(BaseModel):

    start_time:datetime
    end_time:datetime

class EventCreate(BaseModel):

    title:str
    description:Optional[str]
    time_slots:List[TimeSlotCreate]


class VoterCreate(BaseModel):

    voter_name:str
    is_available:bool
    time_slot_id:int

class EventFinalize(BaseModel):
    winning_time_slot_id:int
