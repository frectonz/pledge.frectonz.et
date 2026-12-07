import { etbShort, month, usdShort } from "@shared/format";
import type { ReactNode } from "react";
import type { Gift, Timeline as TimelineData } from "~/server/timeline";

const NODE_ROW = 1;

export function Timeline({ timeline, start, end }: { timeline: TimelineData; start: ReactNode; end: ReactNode }) {
  return (
    <>
      <div className="lanes box">
        <div>In Ethiopia · ETB</div>
        <div className="ink">Month</div>
        <div>Through GWWC · USD</div>
      </div>

      <section className="spine">
        <div className="month">{start}</div>
        {timeline.months.map((m) => (
          <div className="month" key={m.month}>
            <div className="node box ink">
              <b>{month(m.month)}</b>
              <span>{usdShort(m.usdCents)}</span>
            </div>
            {m.gifts.map((gift, i) => (
              <GiftBox key={gift.key} gift={gift} row={NODE_ROW + 1 + i} />
            ))}
          </div>
        ))}
        <div className="month">{end}</div>
      </section>
    </>
  );
}

function GiftBox({ gift, row }: { gift: Gift; row: number }) {
  const props = { className: `gift box ${gift.currency === "ETB" ? "etb" : "usd"}`, style: { gridRow: row } };
  const body = (
    <>
      <div className="row">
        <span>{gift.charityName}</span>
        <span>{usdShort(gift.usdCents)}</span>
      </div>

      <small>{gift.currency === "ETB" ? `${etbShort(gift.amountCents)} @ ${gift.etbPerUsd}` : "via GWWC"}</small>
    </>
  );

  return gift.charityWebsite ? (
    <a {...props} href={gift.charityWebsite} rel="noopener">
      {body}
    </a>
  ) : (
    <div {...props}>{body}</div>
  );
}
