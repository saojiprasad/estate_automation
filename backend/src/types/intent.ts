export type CustomerIntent =
  | "BOOK_VISIT"
  | "ASK_PRICE"
  | "ASK_LOCATION"
  | "NOT_INTERESTED"
  | "RESCHEDULE"
  | "UNKNOWN";

export interface IntentResult {
  intent: CustomerIntent;
  preferred_time?: "TODAY" | "TOMORROW" | "WEEKEND" | string;
  message?: string;
}

