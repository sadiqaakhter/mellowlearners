import { useEffect, useRef, useState } from 'react';

const GAME = `${import.meta.env.BASE_URL}assets/book1/games/moonwalker.html`;

export default function MoonwalkerEmbed({ onLanding }: {
  onLanding: (speed: number, success: boolean) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(740);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const item = event.data;
      if (!item || typeof item !== 'object') return;
      if (item.type === 'mellow:moonwalker:height' && typeof item.height === 'number' && Number.isFinite(item.height)) {
        setHeight(Math.max(400, Math.min(1100, Math.ceil(item.height))));
      }
      if (item.type === 'mellow:moonwalker:landing'
        && typeof item.speed === 'number' && Number.isFinite(item.speed)
        && item.speed >= 0 && item.speed <= 8
        && typeof item.success === 'boolean' && (!item.success || item.speed <= 2)) {
        onLanding(item.speed, item.success);
      }
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onLanding]);

  return <section id="landing-game" aria-label="Moonwalker live landing practice" style={{ scrollMarginTop: 126 }}>
    <iframe src={GAME} ref={frame} title="Moonwalker lunar landing game"
      style={{ display: 'block', width: '100%', height, border: 0, borderRadius: 18, background: '#151234' }} />
  </section>;
}
