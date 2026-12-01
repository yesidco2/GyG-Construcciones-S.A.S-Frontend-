import { useLayoutEffect, useRef } from 'react';

const metrics = [
  { value: 2000, suffix: '', label: 'Horas de trabajo estimadas' },
  { value: 3, suffix: '+', label: 'Años de experiencia' },
  { value: 58, suffix: '', label: 'Proyectos entregados' },
  { value: 100, suffix: '%', label: 'Meta de cumplimiento normativo' },
];

const format = new Intl.NumberFormat('es-CO');

export default function TrustBar() {
  const section = useRef(null);

  useLayoutEffect(() => {
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motion?.matches || !window.requestAnimationFrame) return;

    const element = section.current;
    const numbers = element.querySelectorAll('[data-metric]');
    let frame;
    let start;
    let observer;
    const render = (progress) => {
      numbers.forEach((number, index) => {
        const { value, suffix } = metrics[index];
        number.textContent = format.format(Math.round(value * progress)) + suffix;
      });
    };
    const tick = (now) => {
      start ??= now;
      const progress = Math.min((now - start) / 1600, 1);
      render(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      render(1);
    };
    render(0);
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.25) return;
        observer.disconnect();
        frame = requestAnimationFrame(tick);
      }, { threshold: 0.25 });
      observer.observe(element);
    } else {
      frame = requestAnimationFrame(tick);
    }
    motion?.addEventListener('change', stop);
    return () => {
      stop();
      motion?.removeEventListener('change', stop);
    };
  }, []);

  return (
    <section ref={section} id="indicadores" className="portal-metrics" aria-label="Indicadores de G&G">
      <dl>
        {metrics.map(({ label, value, suffix }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className="sr-only">{format.format(value)}{suffix}</span>
              <span data-metric aria-hidden="true">{format.format(value)}{suffix}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
