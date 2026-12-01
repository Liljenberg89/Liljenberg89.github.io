import type { Profile } from '../../../content/schema';
import { HeroField } from './HeroField';

interface HeroProps {
  profile: Profile;
  cvHref: string;
}

export function Hero({ profile, cvHref }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <HeroField />
      {/* data-intro: step in the CSS-only load cascade (global.css). */}
      <h1 id="hero-heading" data-intro="0">
        {profile.name}
      </h1>
      <p className="hero-title" data-intro="1">
        {profile.title}
      </p>
      <p className="hero-tagline" data-intro="2">
        {profile.tagline}
      </p>
      <div className="hero-actions" data-intro="3">
        <a className="button button-primary" href="#projects">
          View projects
        </a>
        <a className="button" href={cvHref} download>
          Download CV (PDF)
        </a>
      </div>
    </section>
  );
}
