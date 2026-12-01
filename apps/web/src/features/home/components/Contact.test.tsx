import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Contact } from './Contact';

const EMAIL = 'me@example.com';
const GITHUB = 'https://github.com/me';
const LINKEDIN = 'https://www.linkedin.com/in/me';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Contact', () => {
  it('visar e-postadressen som mailto-länk i klartext', () => {
    render(<Contact email={EMAIL} githubUrl={GITHUB} />);
    expect(screen.getByRole('link', { name: EMAIL })).toHaveAttribute(
      'href',
      `mailto:${EMAIL}`,
    );
  });

  it('länkar till GitHub och LinkedIn när den finns', () => {
    render(<Contact email={EMAIL} githubUrl={GITHUB} linkedinUrl={LINKEDIN} />);
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
      'href',
      GITHUB,
    );
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
      'href',
      LINKEDIN,
    );
  });

  it('visar ingen LinkedIn-länk när adressen saknas', () => {
    render(<Contact email={EMAIL} githubUrl={GITHUB} />);
    expect(
      screen.queryByRole('link', { name: /linkedin/i }),
    ).not.toBeInTheDocument();
  });

  it('kopierar adressen och visar en bekräftelse i en live-region', async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined);
    render(<Contact email={EMAIL} githubUrl={GITHUB} />);

    await user.click(screen.getByRole('button', { name: 'Copy email' }));

    expect(writeText).toHaveBeenCalledWith(EMAIL);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('Email copied to clipboard');
  });

  it('visar ett felmeddelande när kopieringen misslyckas', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('denied'),
    );
    render(<Contact email={EMAIL} githubUrl={GITHUB} />);

    await user.click(screen.getByRole('button', { name: 'Copy email' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      `Could not copy. Email: ${EMAIL}`,
    );
  });

  it('visar ett felmeddelande när urklippet inte är tillgängligt', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(
      undefined as unknown as Clipboard,
    );
    render(<Contact email={EMAIL} githubUrl={GITHUB} />);

    await user.click(screen.getByRole('button', { name: 'Copy email' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      `Could not copy. Email: ${EMAIL}`,
    );
  });
});
