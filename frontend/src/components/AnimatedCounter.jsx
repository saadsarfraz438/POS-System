import { useEffect, useState } from 'react';

export default function AnimatedCounter({ value = 0, prefix = '', suffix = '', duration = 550 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let rafId;
    const start = performance.now();
    const initial = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(initial + (target - initial) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <span className="font-mono-num">
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}
