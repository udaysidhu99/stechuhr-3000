import { describe, expect, it } from "vitest";
import { periodContaining } from "./period";
import type { Settings } from "../types";

function settings(overrides: Partial<Settings>): Settings {
  return {
    hourly_rate: 20,
    currency: "USD",
    period_type: "weekly",
    period_anchor: "2026-01-05",
    custom_period_days: 14,
    export_fields: "date,time,hours,description",
    date_format: "american",
    sound_enabled: true,
    ...overrides,
  };
}

describe("periodContaining", () => {
  it("weekly: anchor date and anchor+6 fall in the same period", () => {
    const s = settings({ period_type: "weekly" });
    const anchorPeriod = periodContaining("2026-01-05", s);
    expect(anchorPeriod).toEqual({ start: "2026-01-05", end: "2026-01-11" });
    expect(periodContaining("2026-01-11", s)).toEqual(anchorPeriod);
  });

  it("weekly: anchor-1 is in the previous period, anchor+7 is in the next", () => {
    const s = settings({ period_type: "weekly" });
    expect(periodContaining("2026-01-04", s)).toEqual({ start: "2025-12-29", end: "2026-01-04" });
    expect(periodContaining("2026-01-12", s)).toEqual({ start: "2026-01-12", end: "2026-01-18" });
  });

  it("biweekly: day 13 from anchor is still in-period, day 14 rolls over", () => {
    const s = settings({ period_type: "biweekly" });
    const anchorPeriod = { start: "2026-01-05", end: "2026-01-18" };
    expect(periodContaining("2026-01-18", s)).toEqual(anchorPeriod);
    expect(periodContaining("2026-01-19", s)).toEqual({ start: "2026-01-19", end: "2026-02-01" });
  });

  it("monthly: anchor day 31 clamps in February and reverts in a 31-day month", () => {
    const s = settings({ period_type: "monthly", period_anchor: "2026-01-31" });
    expect(periodContaining("2026-02-10", s)).toEqual({ start: "2026-01-31", end: "2026-02-27" });
    expect(periodContaining("2026-03-05", s)).toEqual({ start: "2026-02-28", end: "2026-03-30" });
    expect(periodContaining("2026-04-01", s)).toEqual({ start: "2026-03-31", end: "2026-04-29" });
  });

  it("custom: respects an arbitrary period length", () => {
    const s = settings({ period_type: "custom", custom_period_days: 10, period_anchor: "2026-01-01" });
    expect(periodContaining("2026-01-10", s)).toEqual({ start: "2026-01-01", end: "2026-01-10" });
    expect(periodContaining("2026-01-11", s)).toEqual({ start: "2026-01-11", end: "2026-01-20" });
  });
});
