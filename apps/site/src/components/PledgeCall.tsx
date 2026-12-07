import { PLEDGE_URL } from "~/pledge";

export function PledgeCall() {
  return (
    <section className="cta box ink">
      <h2>You could do this too.</h2>

      <p>
        If you earn more than you need, a share of it, given well, can do a remarkable amount of good. It doesn't have
        to be 10% on day one. Start smaller and see how it feels.
      </p>

      <a href={PLEDGE_URL}>Take the 10% pledge</a>
    </section>
  );
}
