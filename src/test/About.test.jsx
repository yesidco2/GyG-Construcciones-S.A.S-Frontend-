import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import About from '../components/About';

describe('About environmental policies', () => {
  it('renders a concise, interactive local environmental policy catalog', async () => {
    render(<About />);

    expect(screen.getByRole('heading', { name: 'Políticas ambientales y mitigación' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').filter((button) => (
      button.getAttribute('aria-controls')?.startsWith('environmental-policy-')
    ))).toHaveLength(9);
    expect(screen.getByRole('button', { name: /Manejo de residuos de construcción/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Clasificar los residuos de obra/)).not.toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: /Manejo de residuos de construcción/ }));

    expect(screen.getByRole('button', { name: /Manejo de residuos de construcción/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Clasificar los residuos de obra/)).toBeVisible();
  });
});

describe('About client companies carousel', () => {
  it('shows the selected company and advances to the next slide', async () => {
    const user = userEvent.setup();
    render(<About />);

    const carousel = screen.getByRole('region', { name: 'Empresas que confían en nosotros' });
    expect(within(carousel).getByRole('group', { name: '1 de 3' })).toContainElement(
      within(carousel).getByRole('img', { name: 'Logo de Inversiones Dos Zetas S.A.S.' }),
    );
    expect(within(carousel).queryByRole('group', { name: '2 de 3' })).not.toBeInTheDocument();
    expect(within(carousel).getAllByRole('img')).toHaveLength(1);

    await user.click(within(carousel).getByRole('button', { name: 'Empresa siguiente' }));

    expect(within(carousel).getByRole('group', { name: '2 de 3' })).toContainElement(
      within(carousel).getByRole('img', { name: 'Logo de Coordinadora de Construcción S.A.S.' }),
    );
    expect(within(carousel).getAllByRole('img')).toHaveLength(1);
  });
});
