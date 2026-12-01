import { useState } from 'react';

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
    <div className="contact">
      <p className="contact-email">
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      <button type="button" className="button" onClick={() => void copyEmail()}>
        Copy email
      </button>
      <p className="contact-status" role="status" aria-live="polite">
        {status === 'copied' && 'Email copied to clipboard'}
        {status === 'failed' && `Could not copy. Email: ${email}`}
      </p>
      <ul className="contact-links">
        <li>
          <a href={githubUrl}>GitHub</a>
        </li>
        {linkedinUrl && (
          <li>
            <a href={linkedinUrl}>LinkedIn</a>
          </li>
        )}
      </ul>
    </div>
  );
}
