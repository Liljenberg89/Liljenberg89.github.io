import type { Profile } from '../../../content/schema';

interface AboutProps {
  text: string;
  photo?: Profile['photo'];
  /** Prefix for files in `public/`, i.e. `import.meta.env.BASE_URL`. */
  assetBase: string;
}

export function About({ text, photo, assetBase }: AboutProps) {
  return (
    <div className="about">
      {photo && (
        <img
          className="about-photo"
          src={`${assetBase}${photo.src}`}
          alt={photo.alt}
        />
      )}
      <p>{text}</p>
    </div>
  );
}
