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
      <h1 id="hero-heading">{profile.name}</h1>
      <p className="hero-title">{profile.title}</p>
      <p className="hero-tagline">{profile.tagline}</p>
      <div className="hero-actions">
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
