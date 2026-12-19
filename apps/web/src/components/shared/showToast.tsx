import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Toast } from './Toast';

/** Shows a Toast through the app's sonner Toaster. */
export const showToast = {
  success: (content: ReactNode) => toast.custom(() => <Toast variant="success">{content}</Toast>),
  error: (content: ReactNode) => toast.custom(() => <Toast variant="error">{content}</Toast>),
};
