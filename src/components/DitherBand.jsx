import { useRef } from 'react';
import BayerField from './BayerField';

/** A breathing dithered seam between editorial sections — same material as the hero. */
export default function DitherBand({ hex, palette }) {
  const hostRef = useRef(null);
  return (
    <div className="dither-band" ref={hostRef} aria-hidden="true">
      <BayerField hex={hex} palette={palette} variant="band" hostRef={hostRef} />
    </div>
  );
}