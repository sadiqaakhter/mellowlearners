import type { ReactNode } from 'react';

export default function GiffySubmitFrame({ art, children }: { art: string; children: ReactNode }) {
  return <div className="gm-submit-frame">
    <div className="gm-submit-copy">{children}</div>
    <img className="gm-submit-art" src={art} alt="" width="168" height="168" decoding="async" loading="lazy" />
  </div>;
}
