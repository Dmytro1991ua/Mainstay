import { cn } from "@/shared/lib/utils";

import { ON_TIME_TONE_STYLES } from "../config";
import { formatOnTimePercent, getOnTimeTone } from "../utils";

type OnTimeRateProps = {
  percent: number | null;
};

export const OnTimeRate = ({ percent }: OnTimeRateProps) => {
  const toneStyles = ON_TIME_TONE_STYLES[getOnTimeTone(percent)];

  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-panel-3" aria-hidden>
        <div
          className={cn("h-full rounded-full", toneStyles.bar)}
          style={{ width: `${percent ?? 0}%` }}
        />
      </div>
      <span className={cn("text-[13px] font-medium tabular-nums", toneStyles.text)}>
        {formatOnTimePercent(percent)}
      </span>
    </div>
  );
};
