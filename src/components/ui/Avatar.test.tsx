import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows initials when there is no image', () => {
    render(<Avatar name="Meera Iyer" />);
    expect(screen.getByRole('img', { name: 'Meera Iyer' })).toHaveTextContent('MI');
  });
  it('renders the backend image URL when present', () => {
    const { container } = render(<Avatar name="Meera Iyer" src="https://cdn.example.com/m.png" />);
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn.example.com/m.png');
  });
  it('falls back to initials when the image fails to load', () => {
    const { container } = render(<Avatar name="Dev Patel" src="https://cdn.example.com/broken.png" />);
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'Dev Patel' })).toHaveTextContent('DP');
  });
  it('gives the same person the same colour', () => {
    const a = render(<Avatar name="Same Person" seed={7} />).container.innerHTML;
    const b = render(<Avatar name="Same Person" seed={7} />).container.innerHTML;
    expect(a).toBe(b);
  });
});
