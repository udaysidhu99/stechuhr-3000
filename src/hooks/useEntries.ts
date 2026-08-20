import { useEffect, useState } from "react";
import { fetchEntriesInRange } from "../db";
import type { PeriodRange, TimeEntry } from "../types";

export function useEntries(range: PeriodRange, refreshKey: number) {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchEntriesInRange(range.start, range.end).then((rows) => {
      if (!cancelled) {
        setEntries(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [range.start, range.end, refreshKey]);

  return { entries, loading };
}
