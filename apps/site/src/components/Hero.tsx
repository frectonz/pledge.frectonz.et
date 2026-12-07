import { day, plural, usdShort } from "@shared/format";
import { MEMBER_NUMBER, PLEDGE_DATE, PLEDGE_URL } from "~/pledge";
import type { Timeline } from "~/server/timeline";

export function Hero({ timeline }: { timeline: Timeline }) {
  return (
    <header>
      <p className="huge">
        {usdShort(Math.round(timeline.totalUsdCents / 100) * 100)}
        <small>given since {day(PLEDGE_DATE)}</small>
      </p>

      <section className="about box">
        <p>
          I took the{" "}
          <a className="chip" href={PLEDGE_URL}>
            Giving What We Can pledge
          </a>
          , which means I pledge to give at least 10% of what I earn to the organisations that can do the most good with
          it, for the rest of my working life.
        </p>
        <div className="facts">
          <span>member #{MEMBER_NUMBER}</span>
          <span>{plural(timeline.months.length, "month", "months")}</span>
          <span>{plural(timeline.charityCount, "charity", "charities")}</span>
        </div>
      </section>
    </header>
  );
}
