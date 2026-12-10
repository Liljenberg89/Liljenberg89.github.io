import type { Profile } from '../../../content/schema';

interface AboutProps {
  text: string;
  photo?: Profile['photo'];
  /** Prefix for files in `public/`, i.e. `import.meta.env.BASE_URL`. */
  assetBase: string;
}

export function About({ text, photo, assetBase }: AboutProps) {
  return (
    <div className="grid items-start gap-5 md:flex">
      {photo && (
        <img
          className="aspect-square w-photo shrink-0 rounded-lg object-cover"
          src={`${assetBase}${photo.src}`}
          alt={photo.alt}
        />
      )}
      <p className="max-w-measure text-lg">{text}</p>
    </div>
  );
}
