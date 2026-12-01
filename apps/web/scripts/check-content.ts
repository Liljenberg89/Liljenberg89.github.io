// Fails (non-zero exit) if any content string still contains "lorem" or "todo".
// Run with `npm run check:content` before publishing. Not part of `npm run check`.
import { content } from '../src/content/content.ts';
import { findPlaceholders } from './find-placeholders.ts';

const paths = findPlaceholders(content);

if (paths.length > 0) {
  throw new Error(
    `Placeholder text ("lorem" or "todo") found in:\n${paths.map((path) => `  - ${path}`).join('\n')}`,
  );
}

console.log('Content check passed: no placeholder text found.');
