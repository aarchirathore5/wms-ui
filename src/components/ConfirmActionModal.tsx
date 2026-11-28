import { Alert, Button, Group, Modal, Stack } from '@mantine/core';
import { type ReactNode, useEffect, useRef } from 'react';

import { errorMessage } from '@/api/errors';

interface ConfirmActionPanelProps {
  children: ReactNode;
  confirmLabel: string;
  color?: string;
  pending: boolean;
  error: unknown;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * The body of a confirmation: what will happen, any error, Cancel and Confirm.
 * Focus starts on Cancel, so a stray Enter (keyboard, or a barcode scanner's
 * trailing Enter) can never commit a consequential action unseen.
 */
export function ConfirmActionPanel({
  children,
  confirmLabel,
  color = 'danger',
  pending,
  error,
  onConfirm,
  onCancel,
}: ConfirmActionPanelProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Modals focus `data-autofocus` themselves; a panel swapped into an already
  // open drawer does not get that, so focus Cancel explicitly on mount.
  useEffect(() => cancelRef.current?.focus(), []);

  return (
    <Stack>
      {children}
      {error != null && (
        <Alert color="red" role="alert">
          {errorMessage(error)}
        </Alert>
      )}
      <Group justify="flex-end">
        <Button ref={cancelRef} variant="default" onClick={onCancel} disabled={pending} data-autofocus>
          Cancel
        </Button>
        <Button color={color} onClick={onConfirm} loading={pending}>
          {confirmLabel}
        </Button>
      </Group>
    </Stack>
  );
}

interface ConfirmActionModalProps extends Omit<ConfirmActionPanelProps, 'onCancel'> {
  opened: boolean;
  title: string;
  onClose: () => void;
}

/** Explicit confirmation for consequential actions (unload, removing access). */
export function ConfirmActionModal({ opened, title, onClose, pending, ...panel }: ConfirmActionModalProps) {
  return (
    <Modal opened={opened} onClose={pending ? () => undefined : onClose} title={title} centered>
      <ConfirmActionPanel {...panel} pending={pending} onCancel={onClose} />
    </Modal>
  );
}
