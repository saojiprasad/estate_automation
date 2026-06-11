export interface VisitSlot {
  label: string;
  day: "Saturday" | "Sunday";
  time: string;
  date: Date;
}

function nextWeekday(targetDay: number) {
  const now = new Date();
  const date = new Date(now);
  const diff = (targetDay + 7 - now.getDay()) % 7 || 7;
  date.setDate(now.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function withTime(date: Date, time: string) {
  const result = new Date(date);
  const [hourText, minuteText, modifier] = time.match(/(\d+):(\d+)\s*(AM|PM)/i)?.slice(1) ?? [];
  let hour = Number(hourText);
  const minute = Number(minuteText);

  if (modifier?.toUpperCase() === "PM" && hour !== 12) hour += 12;
  if (modifier?.toUpperCase() === "AM" && hour === 12) hour = 0;

  result.setHours(hour, minute, 0, 0);
  return result;
}

export function getAvailableVisitSlots(): VisitSlot[] {
  const saturday = nextWeekday(6);
  const sunday = nextWeekday(0);

  return [
    { label: "Saturday 11:00 AM", day: "Saturday", time: "11:00 AM", date: withTime(saturday, "11:00 AM") },
    { label: "Saturday 2:00 PM", day: "Saturday", time: "2:00 PM", date: withTime(saturday, "2:00 PM") },
    { label: "Saturday 4:00 PM", day: "Saturday", time: "4:00 PM", date: withTime(saturday, "4:00 PM") },
    { label: "Sunday 12:00 PM", day: "Sunday", time: "12:00 PM", date: withTime(sunday, "12:00 PM") },
    { label: "Sunday 3:00 PM", day: "Sunday", time: "3:00 PM", date: withTime(sunday, "3:00 PM") }
  ];
}

