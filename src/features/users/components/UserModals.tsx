import { Alert, Button, Group, Modal, PasswordInput, Select, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';

import { errorMessage } from '@/api/errors';
import type { AssignableRole, User } from '@/api/types';
import { applyServerFieldErrors, zodValidator } from '@/lib/forms';

import { useCreateUser, useSetPassword, useUpdateUser } from '../api';
import {
  ROLE_OPTIONS,
  createUserSchema,
  editUserSchema,
  resetPasswordSchema,
  type CreateUserValues,
  type EditUserValues,
  type ResetPasswordValues,
} from '../schemas';

interface ModalProps {
  opened: boolean;
  onClose: () => void;
}

function FormError({ error }: { error: unknown }) {
  if (error == null) return null;
  return (
    <Alert color="red" role="alert">
      {errorMessage(error)}
    </Alert>
  );
}

// --------------------------------------------------------------------------- //
// Create
// --------------------------------------------------------------------------- //
export function CreateUserModal({ opened, onClose }: ModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="Create user" centered>
      {opened && <CreateUserForm onClose={onClose} />}
    </Modal>
  );
}

function CreateUserForm({ onClose }: { onClose: () => void }) {
  const createUser = useCreateUser();
  const [formError, setFormError] = useState<unknown>(null);
  const form = useForm<CreateUserValues>({
    initialValues: { username: '', first_name: '', last_name: '', role: 'technician', password: '', confirm: '' },
    validate: zodValidator(createUserSchema),
  });

  const submit = form.onSubmit(({ confirm: _confirm, ...values }) => {
    setFormError(null);
    createUser.mutate(values as CreateUserValues & { role: AssignableRole }, {
      onSuccess: (user) => {
        notifications.show({ color: 'green', message: `User ${user.username} created.` });
        onClose();
      },
      onError: (error) => {
        if (!applyServerFieldErrors(form, error)) setFormError(error);
      },
    });
  });

  return (
    <form onSubmit={submit} noValidate>
      <Stack>
        <TextInput label="Username" required data-autofocus autoComplete="off" {...form.getInputProps('username')} />
        <Group grow>
          <TextInput label="First name" {...form.getInputProps('first_name')} />
          <TextInput label="Last name" {...form.getInputProps('last_name')} />
        </Group>
        <Select label="Role" required data={ROLE_OPTIONS} allowDeselect={false} {...form.getInputProps('role')} />
        <PasswordInput
          label="Password"
          description="12–128 characters, no spaces"
          required
          autoComplete="new-password"
          {...form.getInputProps('password')}
        />
        <PasswordInput
          label="Confirm password"
          required
          autoComplete="new-password"
          {...form.getInputProps('confirm')}
        />
        <FormError error={formError} />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={createUser.isPending}>
            Create user
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

// --------------------------------------------------------------------------- //
// Edit role / name
// --------------------------------------------------------------------------- //
export function EditUserModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  return (
    <Modal opened={user !== null} onClose={onClose} title={`Edit ${user?.username ?? ''}`} centered>
      {user && <EditUserForm key={user.id} user={user} onClose={onClose} />}
    </Modal>
  );
}

function EditUserForm({ user, onClose }: { user: User; onClose: () => void }) {
  const updateUser = useUpdateUser();
  const [formError, setFormError] = useState<unknown>(null);
  const form = useForm<EditUserValues>({
    initialValues: {
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role === 'auditor' ? 'auditor' : 'technician',
    },
    validate: zodValidator(editUserSchema),
  });

  const submit = form.onSubmit((values) => {
    setFormError(null);
    updateUser.mutate(
      { id: user.id, ...values },
      {
        onSuccess: () => {
          notifications.show({ color: 'green', message: `${user.username} updated.` });
          onClose();
        },
        onError: (error) => {
          if (!applyServerFieldErrors(form, error)) setFormError(error);
        },
      },
    );
  });

  return (
    <form onSubmit={submit} noValidate>
      <Stack>
        <Group grow>
          <TextInput label="First name" {...form.getInputProps('first_name')} />
          <TextInput label="Last name" {...form.getInputProps('last_name')} />
        </Group>
        <Select label="Role" data={ROLE_OPTIONS} allowDeselect={false} {...form.getInputProps('role')} />
        <Text size="xs" c="dimmed">
          Role changes apply immediately, including to sessions that are already signed in.
        </Text>
        <FormError error={formError} />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={updateUser.isPending}>
            Save
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

// --------------------------------------------------------------------------- //
// Reset password
// --------------------------------------------------------------------------- //
export function ResetPasswordModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  return (
    <Modal opened={user !== null} onClose={onClose} title={`Reset password for ${user?.username ?? ''}`} centered>
      {user && <ResetPasswordForm key={user.id} user={user} onClose={onClose} />}
    </Modal>
  );
}

function ResetPasswordForm({ user, onClose }: { user: User; onClose: () => void }) {
  const setPassword = useSetPassword();
  const [formError, setFormError] = useState<unknown>(null);
  const form = useForm<ResetPasswordValues>({
    initialValues: { password: '', confirm: '' },
    validate: zodValidator(resetPasswordSchema),
  });

  const submit = form.onSubmit(({ password }) => {
    setFormError(null);
    setPassword.mutate(
      { id: user.id, password },
      {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            message: `Password for ${user.username} reset. They have been signed out everywhere.`,
          });
          onClose();
        },
        onError: (error) => {
          if (!applyServerFieldErrors(form, error)) setFormError(error);
        },
      },
    );
  });

  return (
    <form onSubmit={submit} noValidate>
      <Stack>
        <Text size="sm">
          Setting a new password signs <b>{user.username}</b> out of every active session.
        </Text>
        <PasswordInput
          label="New password"
          description="12–128 characters, no spaces"
          required
          data-autofocus
          autoComplete="new-password"
          {...form.getInputProps('password')}
        />
        <PasswordInput label="Confirm password" required autoComplete="new-password" {...form.getInputProps('confirm')} />
        <FormError error={formError} />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={setPassword.isPending}>
            Set password
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
