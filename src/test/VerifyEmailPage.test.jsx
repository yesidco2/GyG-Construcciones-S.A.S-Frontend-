import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import VerifyEmailPage from '../pages/VerifyEmailPage';

const fetchProfile = vi.hoisted(() => vi.fn());
vi.mock('../services/authService', () => ({ fetchProfile }));

const auth = vi.hoisted(() => ({
  verifyOtp: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock('../services/supabase', () => ({ auth }));

beforeEach(() => {
  vi.resetAllMocks();
  auth.verifyOtp.mockResolvedValue({ error: null });
  auth.updateUser.mockResolvedValue({ error: null });
  fetchProfile.mockResolvedValue({ role: 'INGENIERO' });
  window.history.replaceState(null, '', '/?token_hash=example#verify-email');
});

it('confirms the Supabase email after the user clicks', async () => {
  render(<VerifyEmailPage />);
  expect(auth.verifyOtp).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar mi correo' }));
  expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'example', type: 'email' });
  expect(await screen.findByRole('status')).toHaveTextContent('Correo verificado');
  expect(window.location.search).toBe('');
});

it('verifies a recovery token and sets the new password', async () => {
  render(<VerifyEmailPage recovery />);
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'strong-password');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
  expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'example', type: 'recovery' });
  expect(auth.updateUser).toHaveBeenCalledWith({ password: 'strong-password' });
  expect(await screen.findByRole('status')).toHaveTextContent('Contraseña actualizada');
});

it('accepts the invite and allows retrying the password without consuming the token again', async () => {
  window.history.replaceState(null, '', '/?token_hash=example#aceptar-invitacion');
  auth.updateUser.mockResolvedValueOnce({ error: new Error('weak password') });
  render(<VerifyEmailPage invite />);
  await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'strong-password');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo actualizar la contraseña');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
  expect(auth.verifyOtp).toHaveBeenCalledTimes(1);
  expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'example', type: 'invite' });
  expect(auth.updateUser).toHaveBeenCalledWith({ password: 'strong-password' });
  expect(await screen.findByRole('status')).toHaveTextContent('Invitación aceptada');
  expect(fetchProfile).toHaveBeenCalledTimes(1);
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
});
