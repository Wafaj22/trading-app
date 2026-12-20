import type { AnchorHTMLAttributes, ComponentType } from 'react';

export type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** A navigation link; the app passes a router link; the default is a plain `<a>`. */
export type LinkComponent = ComponentType<LinkComponentProps>;

export function DefaultLink(props: LinkComponentProps) {
  return <a {...props} />;
}
