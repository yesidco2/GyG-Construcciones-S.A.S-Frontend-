import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import HistoricoInducciones from '../components/dashboard/HistoricoInducciones';
import { apiFetch } from '../services/api';

vi.mock('../services/api', () => ({ apiFetch: vi.fn() }));
afterEach(() => { vi.clearAllMocks(); vi.unstubAllGlobals(); });

it('compara jornadas y muestra el histórico inmutable por trabajador', async () => {
  const id = 'jornada-1';
  apiFetch.mockImplementation(async (path) => {
    if (path.endsWith('/historico') && !path.includes('/asignaciones/')) return {
      resumen: { jornadas: 1, trabajadores: 7, porcentaje_entrega: 86, porcentaje_completado: 71 },
      jornadas: [{ id, titulo: 'Trabajo en alturas', creada_en: '2026-11-28T14:00:00Z', cerrada_en: '2026-11-28T16:00:00Z', total: 7, porcentaje_entrega: 86, porcentaje_completado: 71 }],
    };
    return { jornada: { titulo: 'Trabajo en alturas', creada_en: '2026-11-28T14:00:00Z', cerrada_en: '2026-11-28T16:00:00Z' }, trabajadores: [
      { id: '1', numero: 1, nombre: 'Ana Pérez', estado_historico: 'VALIDADA', entrego: true, aciertos: 3, total_preguntas: 3, revisada_en: '2026-11-28T15:00:00Z', revisor: 'Responsable SST' },
      { id: '2', numero: 2, nombre: 'Luis Ruiz', estado_historico: 'NO_REALIZO', entrego: false, aciertos: 0, total_preguntas: 3 },
    ], informes: [] };
  });
  const user = userEvent.setup();
  render(<HistoricoInducciones base="/api/panel/obras/1/inducciones" />);
  expect(await screen.findByText('86%')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Trabajo en alturas/ }));
  expect(await screen.findByText('Ana Pérez')).toBeInTheDocument();
  expect(screen.getByText('No realizó')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'PDF general' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'PDF evidencias' })).toBeInTheDocument();
});
