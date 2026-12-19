import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge our @theme names (globals.css), so e.g. `text-body` is a
// font size and does not remove a text colour like `text-fg-inverse`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['caption', 'label', 'body', 'title', 'heading', 'display', 'price'],
      shadow: [
        'highlight',
        'ring-subtle',
        'card',
        'chip',
        'pill',
        'thumb',
        'control',
        'dock',
        'banner',
        'toast',
        'sheet',
      ],
      ease: ['standard', 'spring'],
      animate: [
        'sheet-up',
        'rise',
        'row-in',
        'star-pop',
        'star-unpop',
        'live-pulse',
        'spin',
        'flash-gain',
        'flash-loss',
        'shimmer',
        'fade-in',
      ],
      radius: ['xs', 'sm', 'md', 'lg', 'sheet', 'full'],
      blur: ['s', 'm', 'l'],
    },
    classGroups: {
      duration: [{ duration: ['fast', 'base', 'slow', 'flash', 'loop'] }],
      'backdrop-blur': ['glass-blur-m', 'glass-blur-l'],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
