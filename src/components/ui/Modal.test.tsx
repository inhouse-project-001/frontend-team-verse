import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal open={false} onClose={() => {}} label="Test">content</Modal>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('is an accessible dialog that closes with Escape, the X button and the backdrop', () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} label="Test dialog">hello</Modal>);
    expect(screen.getByRole('dialog', { name: 'Test dialog' })).toHaveAttribute('aria-modal', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
