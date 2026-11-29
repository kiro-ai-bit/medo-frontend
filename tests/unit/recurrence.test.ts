import { describe, expect, it } from "vitest";
import {
  buildRecurrence,
  describeRecurrence,
  describeScheduleSentence,
  browserTimezone,
} from "@features/schedules/recurrence";

describe("buildRecurrence", () => {
  it("once → date-list sorted deduped", () => {
    expect(
      buildRecurrence({
        kind: "once",
        dates: ["2026-12-05", "2026-12-01", "2026-12-05"],
      }),
    ).toEqual({ kind: "date-list", dates: ["2026-12-01", "2026-12-05"] });
  });

  it("once with no dates throws", () => {
    expect(() => buildRecurrence({ kind: "once", dates: [] })).toThrow();
  });

  it("weekly → RRULE with canonical BYDAY order", () => {
    expect(
      buildRecurrence({
        kind: "weekly",
        interval: 2,
        byDay: ["SU", "MO", "WE"],
      }),
    ).toEqual({
      kind: "rrule",
      rrule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE,SU",
    });
  });

  it("monthly/yearly → RRULE, interval omitted when 1", () => {
    expect(buildRecurrence({ kind: "monthly" })).toEqual({
      kind: "rrule",
      rrule: "FREQ=MONTHLY",
    });
    expect(buildRecurrence({ kind: "yearly", interval: 1 })).toEqual({
      kind: "rrule",
      rrule: "FREQ=YEARLY",
    });
  });
});

describe("describeRecurrence", () => {
  it("previews weekly with days", () => {
    expect(
      describeRecurrence({ kind: "weekly", interval: 1, byDay: ["MO", "FR"] }),
    ).toBe("Every week on MO, FR");
  });
  it("previews plural intervals with correct units", () => {
    expect(describeRecurrence({ kind: "weekly", interval: 2 })).toBe(
      "Every 2 weeks",
    );
    expect(describeRecurrence({ kind: "monthly", interval: 1 })).toBe(
      "Every month",
    );
    expect(describeRecurrence({ kind: "monthly", interval: 3 })).toBe(
      "Every 3 months",
    );
    expect(describeRecurrence({ kind: "yearly", interval: 1 })).toBe(
      "Every year",
    );
    expect(describeRecurrence({ kind: "yearly", interval: 2 })).toBe(
      "Every 2 years",
    );
  });
  it("previews once count", () => {
    expect(describeRecurrence({ kind: "once", dates: ["2026-12-01"] })).toBe(
      "Once on 1 selected date",
    );
  });
});

describe("describeScheduleSentence", () => {
  const today = "2026-11-29";

  it("weekly with days, times and end date", () => {
    expect(
      describeScheduleSentence({
        kind: "weekly",
        interval: 1,
        byDay: ["TU", "WE", "TH"],
        doseTimes: ["08:00"],
        startDate: today,
        endDate: "2026-12-30",
        today,
      }),
    ).toBe(
      "Take it every week on Tuesday, Wednesday and Thursday at 08:00, until 30 December 2026.",
    );
  });

  it("interval > 1 says every N weeks", () => {
    expect(
      describeScheduleSentence({
        kind: "weekly",
        interval: 2,
        byDay: [],
        doseTimes: ["08:00"],
        today,
      }),
    ).toBe("Take it every 2 weeks at 08:00, with no end date.");
  });

  it("once lists long dates", () => {
    expect(
      describeScheduleSentence({
        kind: "once",
        dates: ["2026-12-01", "2026-12-05"],
        doseTimes: ["08:00", "20:00"],
        today,
      }),
    ).toBe(
      "Take it on 1 December 2026 and 5 December 2026 at 08:00 and 20:00, with no end date.",
    );
  });

  it("monthly and future start", () => {
    expect(
      describeScheduleSentence({
        kind: "monthly",
        interval: 1,
        doseTimes: ["09:00"],
        startDate: "2026-12-01",
        today,
      }),
    ).toBe(
      "Take it every month at 09:00, starting 1 December 2026, with no end date.",
    );
  });
});

describe("browserTimezone", () => {
  it("returns an IANA string", () => {
    expect(browserTimezone()).toMatch(/\//);
  });
});
