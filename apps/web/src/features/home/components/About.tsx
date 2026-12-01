import type { Profile } from '../../../content/schema';

interface AboutProps {
  text: string;
  photo?: Profile['photo'];
}

export function About({ text, photo }: AboutProps) {
  return (
    <div className="about">
      {photo && <img className="about-photo" src={photo.src} alt={photo.alt} />}
      <p>{text}</p>
    </div>
  );
}
