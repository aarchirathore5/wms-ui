import { Alert, Button, Center, Loader, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconBuildingWarehouse } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, type Location as RouterLocation } from 'react-router';
import { z } from 'zod';

import { errorMessage } from '@/api/errors';
import { useServerWaking, waitForServer } from '@/api/serverWake';
import { useAuth } from '@/auth/context';
import { zodValidator } from '@/lib/forms';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
});

export function LoginPage() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);
  const waking = useServerWaking();

  // Start waking a sleeping server while the user is still typing.
  useEffect(() => {
    waitForServer().catch(() => undefined);
  }, []);

  const from = (location.state as { from?: RouterLocation } | null)?.from;
  const destination = from ? `${from.pathname}${from.search}` : '/';

  const form = useForm({
    initialValues: { username: '', password: '' },
    validate: zodValidator(loginSchema),
  });

  if (status === 'authenticated') return <Navigate to={destination} replace />;

  const submit = form.onSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      await waitForServer();
      await login({ username: values.username.trim(), password: values.password });
      navigate(destination, { replace: true });
    } catch (caught) {
      setError(caught);
      form.setFieldValue('password', '');
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Center mih="100dvh" p="md" bg="var(--mantine-color-body)">
      <Paper withBorder shadow="md" p="xl" radius="md" w="100%" maw={400}>
        <form onSubmit={submit} noValidate>
          <Stack>
            <Stack gap={4} align="center">
              <IconBuildingWarehouse size={40} color="var(--mantine-primary-color-filled)" aria-hidden />
              <Title order={2}>Warehouse Management</Title>
              <Text c="dimmed" size="sm">
                Sign in to continue
              </Text>
            </Stack>
            {waking && (
              <Alert color="blue" role="status" icon={<Loader size="xs" />} data-testid="server-waking">
                Waking up the server. Free hosting sleeps when idle, so this can take up to a minute.
              </Alert>
            )}
            {error != null && (
              <Alert color="red" role="alert" title="Sign-in failed">
                {errorMessage(error)}
              </Alert>
            )}
            <TextInput
              label="Username"
              autoComplete="username"
              required
              data-autofocus
              autoFocus
              {...form.getInputProps('username')}
            />
            <PasswordInput
              label="Password"
              autoComplete="current-password"
              required
              {...form.getInputProps('password')}
            />
            <Button type="submit" loading={submitting} fullWidth>
              Sign in
            </Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  );
}
