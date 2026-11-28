import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Group,
  Menu,
  NavLink,
  Progress,
  Text,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconBuildingWarehouse, IconLogout, IconMoon, IconSun } from '@tabler/icons-react';
import { Link, Outlet, useLocation, useNavigation } from 'react-router';

import { useAuth } from '@/auth/context';
import { useShuttleAvailabilityNotifications } from '@/features/shuttle/api';

import { NAV_ITEMS } from './navigation';

export function AppLayout() {
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false);
  const { user, can, logout } = useAuth();
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light');

  const items = NAV_ITEMS.filter((item) => !item.capability || can(item.capability));
  useShuttleAvailabilityNotifications(can('operate_stock'));

  return (
    <AppShell
      header={{ height: 48 }}
      navbar={{ width: 208, breakpoint: 'sm', collapsed: { mobile: !navOpened } }}
      padding="md"
      styles={{
        header: { background: 'var(--wms-shell)', color: 'var(--wms-shell-ink)', borderBottom: 0 },
        navbar: { background: 'var(--wms-panel)', borderColor: 'var(--wms-rule)' },
        main: { background: 'var(--wms-ground)' },
      }}
    >
      <AppShell.Header>
        {/* Lazy-loaded pages: show a thin progress bar while their code downloads. */}
        {navigation.state === 'loading' && (
          <Progress value={100} animated size={2} radius={0} pos="absolute" top={0} left={0} right={0} />
        )}
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap">
            <Burger
              opened={navOpened}
              onClick={toggleNav}
              hiddenFrom="sm"
              size="sm"
              color="var(--wms-shell-ink)"
              aria-label="Toggle navigation"
            />
            <IconBuildingWarehouse size={22} color="var(--wms-shell-ink)" aria-hidden />
            <Text fw={600} ff="var(--wms-font-condensed)" fz="md" visibleFrom="xs">
              Warehouse Management
            </Text>
          </Group>
          <Group gap="xs" wrap="nowrap">
            <Tooltip label={`Switch to ${colorScheme === 'dark' ? 'light' : 'dark'} mode`}>
              <ActionIcon
                variant="subtle"
                color="gray"
                c="var(--wms-shell-ink)"
                size="lg"
                aria-label="Toggle colour scheme"
                onClick={() => setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')}
              >
                {colorScheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
              </ActionIcon>
            </Tooltip>
            <Menu position="bottom-end" withinPortal>
              <Menu.Target>
                <UnstyledButton
                  aria-label={`Account menu, ${user?.username ?? ''} (${user?.role_label ?? ''})`}
                  data-testid="account-menu"
                  c="var(--wms-shell-ink)"
                >
                  <Group gap={8} wrap="nowrap">
                    <Avatar size={28} color="slate" variant="filled" radius="xs" fz="xs" fw={600}>
                      {user?.username.slice(0, 2).toUpperCase()}
                    </Avatar>
                    <div>
                      <Text size="sm" fw={600} lh={1.15} visibleFrom="xs">
                        {user?.username}
                      </Text>
                      <Text size="xs" lh={1.15} c="var(--wms-shell-muted)" data-testid="current-role">
                        {user?.role_label}
                      </Text>
                    </div>
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Signed in as {user?.username}</Menu.Label>
                <Menu.Item leftSection={<IconLogout size={14} />} onClick={() => void logout()}>
                  Sign out
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs" aria-label="Main navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            component={Link}
            to={item.to}
            label={item.label}
            leftSection={<item.icon size={18} />}
            active={item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)}
            onClick={closeNav}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
