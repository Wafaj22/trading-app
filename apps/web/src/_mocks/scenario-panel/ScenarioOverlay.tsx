import { FlaskConical, X } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/components/shared/IconButton';
import { ScenarioPanelView } from './ScenarioPanelView';

/** Dev only: floating button that opens the mock ScenarioPanel over the app. */
export function ScenarioOverlay() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed top-0 right-0 z-50 flex flex-col items-end gap-2 p-2 pt-safe">
      <IconButton
        aria-label={open ? 'Close mock scenarios' : 'Open mock scenarios'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X /> : <FlaskConical />}
      </IconButton>
      {open && <ScenarioPanelView className="w-80 shadow-dock" />}
    </div>
  );
}
