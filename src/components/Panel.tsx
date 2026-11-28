import { Box, Card, Group, Title } from '@mantine/core';
import type { ReactNode } from 'react';

import classes from './Panel.module.css';

interface PanelProps {
  title: ReactNode;
  /** Right side of the header bar: counts, toggles, filters. */
  actions?: ReactNode;
  children: ReactNode;
  /** Stretch to the row height (side-by-side panels). */
  fill?: boolean;
  'data-testid'?: string;
}

/**
 * A work area: a ruled header bar with the panel's title and its controls,
 * over a padded body. Replaces floating cards with a titled form section.
 */
export function Panel({ title, actions, children, fill = false, ...rest }: PanelProps) {
  return (
    <Card padding={0} h={fill ? '100%' : undefined} className={classes.panel} {...rest}>
      <Group className={classes.header} justify="space-between" gap="xs" wrap="wrap">
        <Title order={2} className={classes.title}>
          {title}
        </Title>
        {actions}
      </Group>
      <Box className={classes.body}>{children}</Box>
    </Card>
  );
}
