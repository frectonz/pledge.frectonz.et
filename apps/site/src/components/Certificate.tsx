import { day } from "@shared/format";
import { useRef } from "react";
import { PLEDGE_DATE } from "~/pledge";

export function Certificate() {
  const image = useRef<HTMLImageElement>(null);

  const toggleFullscreen = () => {
    const img = image.current;
    if (!img) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (img.requestFullscreen) void img.requestFullscreen();
    else window.open(img.src);
  };

  return (
    <figure className="origin box">
      <button type="button" className="zoom" onClick={toggleFullscreen} aria-label="View the certificate full screen">
        <img
          ref={image}
          src="/certificate.png"
          width={2976}
          height={2097}
          alt="My Giving What We Can pledge certificate"
        />
      </button>

      <figcaption>Signed on {day(PLEDGE_DATE, "short")}</figcaption>
    </figure>
  );
}
