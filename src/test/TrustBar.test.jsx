import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TrustBar from '../components/TrustBar';

afterEach(() => vi.unstubAllGlobals());

it('waits for the indicators to be visible and counts up to the final values', () => {
  let onVisibility;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback) { onVisibility = callback; }
    observe() {}
    disconnect() {}
  });
  let nextFrame;
  const requestFrame = vi.fn(callback => { nextFrame = callback; return 1; });
  vi.stubGlobal('requestAnimationFrame', requestFrame);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());

  const { container } = render(<TrustBar />);
  const values = () => Array.from(container.querySelectorAll('[data-metric]'), node => node.textContent);
  onVisibility([{ intersectionRatio: 0 }]);
  expect(values()).toEqual(['0', '0+', '0', '0%']);
  expect(requestFrame).not.toHaveBeenCalled();

  onVisibility([{ intersectionRatio: 1 }]);
  nextFrame(100);
  nextFrame(900);
  expect(values().slice(1)).toEqual(['2+', '29', '50%']);
  nextFrame(1700);
  expect(values()).toEqual([new Intl.NumberFormat('es-CO').format(2000), '3+', '58', '100%']);
  expect(screen.getByText('Proyectos entregados')).toBeInTheDocument();
});
