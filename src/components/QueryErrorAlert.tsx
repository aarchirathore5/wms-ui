import { Alert, Button } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';

import { errorMessage } from '@/api/errors';

interface QueryErrorAlertProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}

export function QueryErrorAlert({ error, title = 'Could not load data', onRetry }: QueryErrorAlertProps) {
  return (
    <Alert color="red" icon={<IconAlertTriangle size={18} />} title={title} role="alert">
      {errorMessage(error)}
      {onRetry && (
        <Button size="xs" variant="light" color="red" mt="sm" display="block" onClick={onRetry}>
          Retry
        </Button>
      )}
    </Alert>
  );
}
