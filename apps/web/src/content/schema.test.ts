import { describe, expect, it } from 'vitest';
import { contentSchema, type Content } from './schema';

function validContent(): Content {
  return {
    profile: {
      name: 'Ada Example',
      title: 'Junior Developer',
      tagline: 'Looking for a first developer role.',
      about: 'I build things for the web.',
      email: 'ada@example.com',
      githubUrl: 'https://github.com/ada',
      cvPdfPath: 'cv/ada.pdf',
    },
    timeline: [
      {
        kind: 'work',
        title: 'Developer',
        organization: 'Acme',
        start: '2024-01',
        end: '2024-06',
      },
      {
        kind: 'education',
        title: 'Frontend Development',
        organization: 'School',
        start: '2023-08',
      },
    ],
    skills: [{ name: 'Frontend', skills: ['React'] }],
    projects: [
      {
        title: 'Project',
        description: 'A project.',
        tech: ['React'],
        repo: 'ada/project',
      },
    ],
  };
}

function project(
  overrides: Partial<Content['projects'][number]> = {},
): Content['projects'][number] {
  return {
    title: 'Project',
    description: 'A project.',
    tech: ['React'],
    repo: 'ada/project',
    ...overrides,
  };
}

describe('contentSchema', () => {
  it('godkänner giltig data', () => {
    expect(contentSchema.safeParse(validContent()).success).toBe(true);
  });

  it('godkänner valfria fält när de är korrekt ifyllda', () => {
    const data = validContent();
    data.profile.linkedinUrl = 'https://www.linkedin.com/in/ada';
    data.profile.photo = { src: 'photo.jpg', alt: 'Ada smiling' };
    data.projects = [
      project({
        featured: true,
        demoUrl: 'https://example.com',
        screenshot: { src: 'shot.png', alt: 'Start page' },
      }),
      project({
        repo: undefined,
        screenshot: { src: 'shot.png', alt: 'Start page' },
      }),
    ];
    expect(contentSchema.safeParse(data).success).toBe(true);
  });

  it('avvisar en profil som saknar ett obligatoriskt fält', () => {
    const data = validContent();
    const profileWithoutName: Partial<Content['profile']> = {
      ...data.profile,
    };
    delete profileWithoutName.name;
    const result = contentSchema.safeParse({
      ...data,
      profile: profileWithoutName,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['profile', 'name']);
  });

  it('avvisar en ogiltig e-postadress', () => {
    const data = validContent();
    data.profile.email = 'inte-en-adress';
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar 0 projekt', () => {
    const data = validContent();
    data.projects = [];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('godkänner 6 projekt men avvisar 7', () => {
    const data = validContent();
    data.projects = Array.from({ length: 6 }, () => project());
    expect(contentSchema.safeParse(data).success).toBe(true);
    data.projects = Array.from({ length: 7 }, () => project());
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar fler än ett featured-projekt', () => {
    const data = validContent();
    data.projects = [project({ featured: true }), project({ featured: true })];
    const result = contentSchema.safeParse(data);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['projects']);
  });

  it('avvisar ett projekt utan både repo och skärmbild', () => {
    const data = validContent();
    data.projects = [project({ repo: undefined })];
    const result = contentSchema.safeParse(data);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual([
      'projects',
      0,
      'screenshot',
    ]);
  });

  it('avvisar ett repo som inte har formen owner/name', () => {
    const data = validContent();
    data.projects = [project({ repo: 'bara-namn' })];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it.each(['../evil', 'owner/..', './name', 'owner/.'])(
    'avvisar repot %s där en del bara består av punkter',
    (repo) => {
      const data = validContent();
      data.projects = [project({ repo })];
      expect(contentSchema.safeParse(data).success).toBe(false);
    },
  );

  it('godkänner reponamn med punkter, bindestreck och understreck', () => {
    const data = validContent();
    data.projects = [project({ repo: 'Liljenberg89/Liljenberg89.github.io' })];
    expect(contentSchema.safeParse(data).success).toBe(true);
  });

  it('avvisar en skärmbild utan alt-text', () => {
    const data = validContent();
    data.projects = [project({ screenshot: { src: 'shot.png', alt: '' } })];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar ett foto utan alt-text', () => {
    const data = validContent();
    data.profile.photo = { src: 'photo.jpg', alt: '' };
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar end före start i tidslinjen', () => {
    const data = validContent();
    data.timeline = [
      {
        kind: 'work',
        title: 'Developer',
        organization: 'Acme',
        start: '2024-06',
        end: '2024-01',
      },
    ];
    const result = contentSchema.safeParse(data);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['timeline', 0, 'end']);
  });

  it('godkänner end samma månad som start', () => {
    const data = validContent();
    data.timeline = [
      {
        kind: 'work',
        title: 'Developer',
        organization: 'Acme',
        start: '2024-06',
        end: '2024-06',
      },
    ];
    expect(contentSchema.safeParse(data).success).toBe(true);
  });

  it('avvisar datum som inte har formen YYYY-MM', () => {
    const data = validContent();
    data.timeline = [
      {
        kind: 'work',
        title: 'Developer',
        organization: 'Acme',
        start: '2024-13',
      },
    ];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar en kompetensgrupp utan kompetenser', () => {
    const data = validContent();
    data.skills = [{ name: 'Frontend', skills: [] }];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });

  it('avvisar ett projekt utan teknik', () => {
    const data = validContent();
    data.projects = [project({ tech: [] })];
    expect(contentSchema.safeParse(data).success).toBe(false);
  });
});
