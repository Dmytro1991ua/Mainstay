import { cn } from "@/shared/lib/utils";

import { ON_TIME_TONE_STYLES } from "../config";
import {
  countRatedTasks,
  formatCount,
  formatOnTimePercent,
  formatOnTimeRule,
  getOnTimeTone,
} from "../utils";

import type { OnTimeFigures } from "../api/reports.api";

type OnTimeSummaryCardsProps = {
  summary: OnTimeFigures;
  allowedDelayDays: number;
};

export const OnTimeSummaryCards = ({ summary, allowedDelayDays }: OnTimeSummaryCardsProps) => {
  const ratedTasks = countRatedTasks(summary);

  const cards = [
    {
      label: "On-time rate",
      value: formatOnTimePercent(summary.onTimePercent),
      valueClassName: ON_TIME_TONE_STYLES[getOnTimeTone(summary.onTimePercent)].text,
      hint:
        ratedTasks > 0
          ? `${formatCount(summary.onTime)} of ${formatCount(ratedTasks)} tasks`
          : "No task has reached its deadline yet",
    },
    {
      label: "On time",
      value: formatCount(summary.onTime),
      hint: formatOnTimeRule(allowedDelayDays),
    },
    {
      label: "Late",
      value: formatCount(summary.late),
      valueClassName: summary.late > 0 ? "text-amber" : undefined,
      hint: "Done after the deadline",
    },
    {
      label: "Missed",
      value: formatCount(summary.missed),
      valueClassName: summary.missed > 0 ? "text-red" : undefined,
      hint: "Not done, deadline passed",
    },
    {
      label: "Still open",
      value: formatCount(summary.stillOpen),
      hint: "Not in the rate until its deadline",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {cards.map((card, index) => (
        <div
          key={card.label}
          className={cn(
            "rounded-xl border border-border bg-panel p-4 shadow-card",
            index === 0 && "col-span-2 sm:col-span-1",
          )}
        >
          <p className="text-[13px] font-medium text-text-3">{card.label}</p>
          <p
            className={cn(
              "mt-0.5 text-2xl font-semibold tabular-nums text-text",
              card.valueClassName,
            )}
          >
            {card.value}
          </p>
          <p className="mt-0.5 text-xs text-text-3">{card.hint}</p>
        </div>
      ))}
    </div>
  );
};
