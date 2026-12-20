import { Link } from 'react-router';
import type { LinkComponentProps } from '@/components/shared/DefaultLink';

/** `LinkComponent` for the app: client-side navigation with React Router. */
export function RouterLink({ href, ...props }: LinkComponentProps) {
  return <Link to={href} {...props} />;
}
