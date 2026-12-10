import { useState } from 'react';
import { buttonClass } from '../../../components/ui/button';

interface ContactProps {
  email: string;
  githubUrl: string;
  linkedinUrl?: string;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

export function Contact({ email, githubUrl, linkedinUrl }: ContactProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  async function copyEmail() {
    // Clear first so the live region changes, and is announced again, on every click.
    setStatus('idle');
    // `navigator.clipboard` is missing in insecure contexts and some browsers.
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (!clipboard) {
      setStatus('failed');
      return;
    }
    try {
      await clipboard.writeText(email);
      setStatus('copied');
    } catch {
      // Expected when the user or browser denies clipboard access.
      setStatus('failed');
    }
  }

  return (
    <div className="grid justify-items-start gap-2">
      <p className="font-display text-xl font-medium tracking-heading wrap-anywhere">
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      {/* The copy button and the profile links share one row of actions. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          className={buttonClass()}
          onClick={() => void copyEmail()}
        >
          Copy email
        </button>
        <ul className="flex flex-wrap gap-4 font-medium">
          <li>
            <a href={githubUrl} className="inline-flex min-h-tap items-center">
              GitHub
            </a>
          </li>
          {linkedinUrl && (
            <li>
              <a
                href={linkedinUrl}
                className="inline-flex min-h-tap items-center"
              >
                LinkedIn
              </a>
            </li>
          )}
        </ul>
      </div>
      {/* Last, and one line tall even when empty, so nothing moves when a message appears. */}
      <p
        className="min-h-line-sm text-sm text-text-muted"
        role="status"
        aria-live="polite"
      >
        {status === 'copied' && 'Email copied to clipboard'}
        {status === 'failed' && `Could not copy. Email: ${email}`}
      </p>
    </div>
  );
}
