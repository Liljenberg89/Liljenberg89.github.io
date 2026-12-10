/** Classes for links and buttons that look like buttons. */
export type ButtonVariant = 'primary' | 'secondary';

const BASE =
  'inline-flex min-h-tap cursor-pointer items-center justify-center rounded-full border px-4 font-medium no-underline transition-colors';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-accent bg-accent text-on-accent hover:border-accent-hover hover:bg-accent-hover hover:text-on-accent',
  secondary:
    'border-border-strong bg-transparent text-text hover:border-text hover:bg-surface hover:text-text',
};

export function buttonClass(variant: ButtonVariant = 'secondary'): string {
  return `${BASE} ${VARIANTS[variant]}`;
}
