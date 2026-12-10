import type { Profile } from '../../../content/schema';
import { buttonClass } from '../../../components/ui/button';
import { HeroField } from './HeroField';

interface HeroProps {
  profile: Profile;
  cvHref: string;
}

export function Hero({ profile, cvHref }: HeroProps) {
  return (
    <section
      className="relative isolate grid content-center gap-4 pt-section"
      aria-labelledby="hero-heading"
    >
      <HeroField />
      {/* No bottom padding: the next section's pt-section sets the gap, as between all sections. */}
      {/* data-intro: step in the CSS-only load cascade (global.css). */}
      <h1 id="hero-heading" data-intro="0">
        {profile.name}
      </h1>
      <p
        className="font-display text-xl leading-heading font-medium tracking-heading"
        data-intro="1"
      >
        {profile.title}
      </p>
      <p className="max-w-measure text-lg text-text-muted" data-intro="2">
        {profile.tagline}
      </p>
      <div className="mt-3 flex flex-wrap gap-3" data-intro="3">
        <a className={buttonClass('primary')} href="#projects">
          View projects
        </a>
        <a className={buttonClass()} href={cvHref} download>
          Download CV (PDF)
        </a>
      </div>
    </section>
  );
}
