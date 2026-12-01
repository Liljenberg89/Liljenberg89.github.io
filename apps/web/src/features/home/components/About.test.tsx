import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { About } from './About';

describe('About', () => {
  it('visar profiltexten', () => {
    render(<About text="I build things." />);
    expect(screen.getByText('I build things.')).toBeInTheDocument();
  });

  it('visar fotot med alt-text när det finns', () => {
    render(
      <About
        text="I build things."
        photo={{ src: 'img/me.jpg', alt: 'Portrait of me' }}
      />,
    );
    expect(screen.getByRole('img', { name: 'Portrait of me' })).toHaveAttribute(
      'src',
      'img/me.jpg',
    );
  });

  it('visar ingen bild när foto saknas', () => {
    render(<About text="I build things." />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
