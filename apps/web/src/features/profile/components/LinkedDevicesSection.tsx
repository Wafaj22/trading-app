import type { ReactNode } from 'react';
import { Smartphone } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { SectionHeader } from '@/components/shared/SectionHeader';
import type { LinkedDevicesVM, LinkedDeviceVM } from '../mappers/devices';
import { LinkedDeviceRow } from './LinkedDeviceRow';

type LinkedDevicesSectionProps = {
  title: string;
  devices: LinkedDevicesVM;
  empty: { title: string; description: string };
  onUnlink: (device: LinkedDeviceVM) => void;
  /** Offline: Unlink buttons are disabled. */
  disabled?: boolean;
  /** Shown under the list (the link form). */
  children?: ReactNode;
};

/** "Linked devices" with its count, the rows or the devices EmptyState (inline row), then the link form. */
export function LinkedDevicesSection({
  title,
  devices,
  empty,
  onUnlink,
  disabled,
  children,
}: LinkedDevicesSectionProps) {
  return (
    <section className="pt-6">
      <SectionHeader title={title} trailing={devices.countText} className="px-0" />
      {devices.rows.length === 0 ? (
        <EmptyState
          layout="inline"
          icon={<Smartphone strokeWidth={1.8} />}
          title={empty.title}
          description={empty.description}
        />
      ) : (
        <ul>
          {devices.rows.map((d) => (
            <li key={d.id}>
              <LinkedDeviceRow device={d} onUnlink={() => onUnlink(d)} disabled={disabled} />
            </li>
          ))}
        </ul>
      )}
      {children}
    </section>
  );
}
