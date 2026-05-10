import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, UserRound } from "lucide-react";
import { AvailabilityGrid } from "../components/events/AvailabilityGrid";
import { CommonTimeCard } from "../components/events/CommonTimeCard";
import { FinalizeMeetingModal } from "../components/events/FinalizeMeetingModal";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import {
  fetchEventById,
  submitEventVotes,
} from "../features/events/eventsSlice";
import { useAuth } from "../hooks/useAuth";
import { useCommonAvailability } from "../hooks/useCommonAvailability";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { SubmitVotePayload } from "../types/database";
import type { CommonTimeSlot } from "../types/ui";

export function VoteEventPage() {
  const { eventId = "" } = useParams();
  const dispatch = useAppDispatch();
  const { activeEvent, status, error } = useAppSelector(
    (state) => state.events,
  );
  const { user } = useAuth();
  const availability = useCommonAvailability(activeEvent);

  const [voter_name, setVoterName] = useState("");
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [selectedMeetingSlot, setSelectedMeetingSlot] =
    useState<CommonTimeSlot | null>(null);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [voteSaved, setVoteSaved] = useState(false);

  useEffect(() => {
    if (eventId) dispatch(fetchEventById(eventId));
  }, [dispatch, eventId]);

  useEffect(() => {
    if (user?.user_metadata?.full_name)
      setVoterName(String(user.user_metadata.full_name));
    else if (user?.email) setVoterName(user.email.split("@")[0]);
  }, [user]);

  useEffect(() => {
    if (activeEvent) console.log("time_slots[0]", activeEvent.time_slots[0]);
  }, [activeEvent]);

  const canVote = useMemo(
    () => voter_name.trim() && selectedSlotIds.length > 0,
    [selectedSlotIds.length, voter_name],
  );

  const toggleSlot = (slotId: string) => {
    setVoteSaved(false);
    setSelectedSlotIds((items) =>
      items.includes(slotId)
        ? items.filter((id) => id !== slotId)
        : [...items, slotId],
    );
  };

  const handleVote = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeEvent || !canVote) return;

    const payloads: SubmitVotePayload[] = activeEvent.time_slots.map(
      (slot) => ({
        time_slot_id: slot.id,
        voter_name: voter_name.trim(),
        is_available: selectedSlotIds.includes(slot.id),
      }),
    );

    const result = await dispatch(
      submitEventVotes({ event_id: activeEvent.id, payloads }),
    );
    if (submitEventVotes.fulfilled.match(result)) setVoteSaved(true);
    console.log("vote payloads", payloads);
  };

  const openMeetingModal = (slot: CommonTimeSlot) => {
    setSelectedMeetingSlot(slot);
    setMeetingModalOpen(true);
  };

  if (status === "loading" && !activeEvent) {
    return (
      <Card>
        <p className="muted">Loading poll...</p>
      </Card>
    );
  }

  if (!activeEvent) {
    return (
      <Card>
        <p className="alert danger">{error || "Poll not found."}</p>
      </Card>
    );
  }

  return (
    <div className="vote-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>

      <div className="vote-layout">
        <section className="vote-main">
          <Card>
            <div className="section-heading compact">
              <span className="eyebrow">Meeting poll</span>
              <h1>{activeEvent.title}</h1>
              <p>
                {activeEvent.description ||
                  "Select every time when you are available."}
              </p>
            </div>
            {activeEvent.final_meeting_link ? (
              <div className="alert success">
                Meeting already created:{" "}
                <a
                  href={activeEvent.final_meeting_link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Teams link
                </a>
              </div>
            ) : null}
          </Card>

          <Card>
            <form className="vote-form" onSubmit={handleVote}>
              <Input
                label="Your name"
                value={voter_name}
                onChange={(event) => setVoterName(event.target.value)}
                icon={<UserRound size={16} />}
                required
              />

              <AvailabilityGrid
                event={activeEvent}
                availability={availability}
                selectedSlotIds={selectedSlotIds}
                onToggleSlot={toggleSlot}
              />

              {voteSaved ? (
                <div className="alert success">
                  Your vote was saved. The common time list has been updated.
                </div>
              ) : null}
              {error ? <div className="alert danger">{error}</div> : null}

              <div className="form-actions">
                <Button
                  type="submit"
                  disabled={!canVote || status === "loading"}
                >
                  {status === "loading" ? "Saving..." : "Submit vote"}
                </Button>
              </div>
            </form>
          </Card>
        </section>

        <aside className="vote-side">
          <CommonTimeCard
            availability={availability}
            onFinalizeMeeting={openMeetingModal}
          />
        </aside>
      </div>

      <FinalizeMeetingModal
        event={activeEvent}
        selected={selectedMeetingSlot}
        open={meetingModalOpen}
        onClose={() => setMeetingModalOpen(false)}
      />
    </div>
  );
}
