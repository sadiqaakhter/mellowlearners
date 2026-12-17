import type { ReactNode } from 'react';

export default function GiffySubmitFrame({ art, children }: { art: string; children: ReactNode }) {
  return <div className="gm-submit-frame">
    <div className="gm-submit-copy">{children}</div>
    <div className="gm-submit-scene" aria-hidden="true">
      <img className="gm-submit-art" src={art} alt="" width="400" height="400" decoding="async" loading="lazy" />
    </div>
  </div>;
}
