import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Settings from '../Settings';

describe('Settings component', () => {
  it('allows navigating to settings', () => {
    const onUpdate = vi.fn();
    render(
      <Settings
        apiKey="key-old"
        onUpdateKey={onUpdate}
        onClearKey={vi.fn()}
        onBack={vi.fn()}
      />
    );
    expect(screen.getByText('Kunci API Groq')).toBeInTheDocument();
  });

  it('allows editing the key', () => {
    const onUpdate = vi.fn();
    render(
      <Settings
        apiKey="key-old"
        onUpdateKey={onUpdate}
        onClearKey={vi.fn()}
        onBack={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'key-new' } });
    fireEvent.click(screen.getByRole('button', { name: /simpan/i }));
    expect(onUpdate).toHaveBeenCalledWith('key-new');
  });

  it('allows clearing the key with confirmation', () => {
    const onClear = vi.fn();
    render(
      <Settings
        apiKey="key-old"
        onUpdateKey={vi.fn()}
        onClearKey={onClear}
        onBack={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /hapus/i }));
    expect(screen.getByText(/Hapus kunci\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ya, hapus/i }));
    expect(onClear).toHaveBeenCalled();
  });
});
