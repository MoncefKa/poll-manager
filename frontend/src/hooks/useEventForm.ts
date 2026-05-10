import { useCallback, useMemo, useState } from 'react';
import type { CreateEventPayload } from '../types/database';
import type { TimeSlotDraft } from '../types/ui';

const emptySlot = (): TimeSlotDraft => ({
  start_time: '',
  end_time: '',
});

export function useEventForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [time_slots, setTimeSlots] = useState<TimeSlotDraft[]>([emptySlot()]);

  const addSlot = useCallback(() => setTimeSlots((items) => [...items, emptySlot()]), []);
  const removeSlot = useCallback((index: number) => setTimeSlots((items) => items.filter((_, itemIndex) => itemIndex !== index)), []);
  const updateSlot = useCallback((index: number, field: keyof TimeSlotDraft, value: string) => {
    setTimeSlots((items) => items.map((slot, itemIndex) => (itemIndex === index ? { ...slot, [field]: value } : slot)));
  }, []);

  const cleanedSlots = useMemo(() => time_slots.filter((slot) => slot.start_time && slot.end_time), [time_slots]);

  const validation = useMemo(() => {
    if (!title.trim()) return 'Add a meeting title.';
    if (cleanedSlots.length === 0) return 'Add at least one proposed time.';
    if (cleanedSlots.some((slot) => new Date(slot.start_time) >= new Date(slot.end_time))) return 'Each end time must be after its start time.';
    return null;
  }, [cleanedSlots, title]);

  const payload = useMemo<CreateEventPayload>(() => ({
    title: title.trim(),
    description: description.trim() || undefined,
    time_slots: cleanedSlots.map((slot) => ({
      start_time: new Date(slot.start_time).toISOString(),
      end_time: new Date(slot.end_time).toISOString(),
    })),
  }), [cleanedSlots, description, title]);

  return {
    fields: { title, description, time_slots },
    setters: { setTitle, setDescription, updateSlot, addSlot, removeSlot },
    payload,
    validation,
  };
}
