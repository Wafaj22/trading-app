import { useState } from 'react';
import { AsyncStateView } from '@/components/shared/AsyncStateView';
import { ErrorBlock } from '@/components/shared/ErrorBlock';
import { SkeletonRowList } from '@/components/shared/SkeletonPresets';
import { showToast } from '@/components/shared/showToast';
import { useConnectionState } from '@/hooks/useConnectionState';
import { useCopy } from '@/hooks/useCopy';
import { useSheet } from '@/hooks/useSheet';
import {
  PROFILE_COPY as COPY,
  linkDeviceErrorText,
  toDeviceIdVM,
  toDeviceToastText,
  toLinkedDevicesVM,
  toLinkedDeviceVM,
  toProfileHeaderVM,
  toUnlinkTitle,
  type LinkDeviceError,
  type LinkedDeviceVM,
} from '@/view-models/devices';
import { DeviceIdCard } from './components/DeviceIdCard';
import { LinkDeviceForm } from './components/LinkDeviceForm';
import { LinkedDevicesSection } from './components/LinkedDevicesSection';
import { ProfileCard } from './components/ProfileCard';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileLayout } from './components/ProfileLayout';
import { UnlinkSheet } from './components/UnlinkSheet';
import { isDeviceNotFound, useDevices, useLinkDevice, useUnlinkDevice } from './hooks/useDevices';

/** Profile screen (Profile.dc.html, ProfileEmpty.dc.html, ProfileIdStates.dc.html, UnlinkSheet.dc.html). */
export function ProfileView() {
  const devices = useDevices();
  const offline = useConnectionState() === 'offline';
  const { copy, copied } = useCopy();
  const link = useLinkDevice();
  const unlink = useUnlinkDevice();
  const sheet = useSheet();
  const [idInput, setIdInput] = useState('');
  const [linkError, setLinkError] = useState<LinkDeviceError | null>(null);
  const [target, setTarget] = useState<LinkedDeviceVM | null>(null);
  const data = devices.data;

  const onIdChange = (value: string) => {
    setIdInput(value);
    setLinkError(null);
  };

  const onLink = () => {
    if (!data) return;
    if (idInput === data.thisDevice.deviceId) return setLinkError('own-id');
    link.mutate(idInput, {
      onSuccess: (res) => {
        const added = res.linked.find((d) => d.deviceId === idInput);
        setIdInput('');
        if (added) showToast.success(toDeviceToastText(toLinkedDeviceVM(added).name, 'linked'));
      },
      onError: (err) =>
        isDeviceNotFound(err) ? setLinkError('not-found') : showToast.error(COPY.linkError),
    });
  };

  const onUnlinkAsk = (device: LinkedDeviceVM) => {
    setTarget(device);
    sheet.show();
  };

  const onUnlinkConfirm = () => {
    if (!target) return;
    unlink.mutate(target.id, {
      onSuccess: () => {
        sheet.hide();
        showToast.success(toDeviceToastText(target.name, 'unlinked'));
      },
      onError: () => showToast.error(COPY.unlinkError),
    });
  };

  return (
    <ProfileLayout title={COPY.title}>
      <AsyncStateView
        isLoading={devices.isPending}
        isError={devices.isError && !data}
        loading={<SkeletonRowList rows={4} label={COPY.loadingLabel} />}
        error={
          <ErrorBlock
            title={COPY.errorTitle}
            description={COPY.errorDescription}
            onRetry={() => void devices.refetch()}
          />
        }
      >
        {data && (
          <>
            <ProfileCard>
              <ProfileHeader profile={toProfileHeaderVM(data)} />
              <DeviceIdCard
                device={toDeviceIdVM(data.thisDevice.deviceId)}
                copied={copied}
                onCopy={() => void copy(data.thisDevice.deviceId)}
              />
            </ProfileCard>
            <LinkedDevicesSection
              title={COPY.linkedTitle}
              devices={toLinkedDevicesVM(data)}
              empty={{ title: COPY.emptyTitle, description: COPY.emptyDescription }}
              onUnlink={onUnlinkAsk}
              disabled={offline}
            >
              <LinkDeviceForm
                value={idInput}
                onValueChange={onIdChange}
                onSubmit={onLink}
                error={
                  linkError
                    ? { variant: linkError, message: linkDeviceErrorText(linkError, idInput) }
                    : undefined
                }
                pending={link.isPending}
                disabled={offline}
              />
            </LinkedDevicesSection>
          </>
        )}
      </AsyncStateView>
      <UnlinkSheet
        open={sheet.open}
        onOpenChange={sheet.onOpenChange}
        device={target}
        title={target ? toUnlinkTitle(target) : ''}
        warning={COPY.unlinkWarning}
        confirmLabel={COPY.unlinkConfirm}
        cancelLabel={COPY.unlinkCancel}
        onConfirm={onUnlinkConfirm}
        pending={unlink.isPending}
      />
    </ProfileLayout>
  );
}
