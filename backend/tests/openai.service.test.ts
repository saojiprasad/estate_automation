import { detectIntentHeuristic } from "../src/services/openai.service.js";

describe("detectIntentHeuristic", () => {
  it("detects booking intent from weekend replies", () => {
    expect(detectIntentHeuristic("This weekend works for me")).toEqual({
      intent: "BOOK_VISIT",
      preferred_time: "WEEKEND"
    });
  });

  it("detects price questions", () => {
    expect(detectIntentHeuristic("How much does it cost?")).toEqual({
      intent: "ASK_PRICE"
    });
  });
});
