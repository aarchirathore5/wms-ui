import { Badge, Group, Text, Tooltip } from '@mantine/core';

import { formatRelative } from '@/lib/format';
import { useNow } from '@/hooks/useNow';

interface LiveIndicatorProps {
  updatedAt: number;
  isError: boolean;
  intervalMs: number;
}

/** Tells the user how fresh the data is, and says so plainly when polling fails. */
export function LiveIndicator({ updatedAt, isError, intervalMs }: LiveIndicatorProps) {
  const now = useNow();
  const label = updatedAt ? `Updated ${formatRelative(new Date(updatedAt), now)}` : 'Connecting…';

  return (
    <Tooltip label={`Refreshes automatically every ${intervalMs / 1000} s while this tab is open`}>
      <Group gap={6} wrap="nowrap" aria-live="polite">
        {isError ? (
          <Badge color="orange" variant="light">
            Connection problem – showing last known state
          </Badge>
        ) : (
          <Badge color="teal" variant="dot">
            Live
          </Badge>
        )}
        <Text size="xs" c="dimmed">
          {label}
        </Text>
      </Group>
    </Tooltip>
  );
}
