import { daysInMonth, formatMonthLabel } from "../../lib/period";
import "./Calendar.css";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

interface CalendarProps {
  year: number;
  month: number; // 1-12
  selectedDate: string;
  todayDate: string;
  hoursByDate: Record<string, number>;
  onSelectDate: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
}

export function Calendar({
  year,
  month,
  selectedDate,
  todayDate,
  hoursByDate,
  onSelectDate,
  onMonthChange,
}: CalendarProps) {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const leadingBlanks = firstOfMonth.getUTCDay();
  const totalDays = daysInMonth(year, month);

  const cells: (number | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function goPrevMonth() {
    if (month === 1) onMonthChange(year - 1, 12);
    else onMonthChange(year, month - 1);
  }

  function goNextMonth() {
    if (month === 12) onMonthChange(year + 1, 1);
    else onMonthChange(year, month + 1);
  }

  function dateOf(day: number): string {
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  return (
    <div className="retro-calendar retro-raised">
      <div className="retro-calendar-header">
        <button className="retro-raised retro-calendar-nav" onClick={goPrevMonth} aria-label="Previous month">
          &larr;
        </button>
        <span className="retro-calendar-title">{formatMonthLabel(year, month)}</span>
        <button className="retro-raised retro-calendar-nav" onClick={goNextMonth} aria-label="Next month">
          &rarr;
        </button>
      </div>

      <div className="retro-calendar-grid retro-calendar-weekdays">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="retro-calendar-weekday">
            {wd}
          </div>
        ))}
      </div>

      <div className="retro-calendar-grid">
        {cells.map((day, i) => {
          if (day === null) return <div key={i} className="retro-calendar-cell retro-calendar-cell-empty" />;
          const date = dateOf(day);
          const hasEntry = hoursByDate[date] > 0;
          const isSelected = date === selectedDate;
          const isToday = date === todayDate;
          const classes = [
            "retro-calendar-cell",
            "retro-calendar-day",
            isSelected ? "selected" : "",
            isToday ? "today" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={i}
              className={classes}
              onClick={() => onSelectDate(date)}
              title={hasEntry ? `${hoursByDate[date].toFixed(2)}h logged` : undefined}
            >
              {day}
              {hasEntry && <span className="retro-calendar-dot" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
