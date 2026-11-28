import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Menu,
  Pagination,
  ScrollArea,
  Table,
  Text,
  TextInput,
  Tooltip,
  VisuallyHidden,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconDots,
  IconKey,
  IconLock,
  IconPencil,
  IconSearch,
  IconUserOff,
  IconUserCheck,
  IconUserPlus,
} from '@tabler/icons-react';
import { useState } from 'react';

import type { Role, User } from '@/api/types';
import { useAuth } from '@/auth/context';
import { ConfirmActionModal } from '@/components/ConfirmActionModal';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { formatDateTime } from '@/lib/format';

import { USERS_PAGE_SIZE, useUpdateUser, useUsers } from './api';
import { CreateUserModal, EditUserModal, ResetPasswordModal } from './components/UserModals';

const ROLE_COLOR: Record<Role, string> = { admin: 'grape', auditor: 'blue', technician: 'orange' };

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [search] = useDebouncedValue(searchInput.trim(), 300);
  const [page, setPage] = useState(1);
  const users = useUsers({ search, page });

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);
  const [toggling, setToggling] = useState<User | null>(null);
  const toggleAccess = useUpdateUser();

  const confirmToggle = () => {
    if (!toggling) return;
    const isActive = !toggling.is_active;
    toggleAccess.mutate(
      { id: toggling.id, is_active: isActive },
      {
        onSuccess: (user) => {
          notifications.show({
            color: 'green',
            message: isActive ? `${user.username} can sign in again.` : `${user.username} no longer has access.`,
          });
          setToggling(null);
        },
      },
    );
  };

  const totalPages = Math.max(1, Math.ceil((users.data?.count ?? 0) / USERS_PAGE_SIZE));

  return (
    <>
      <PageHeader
        title="Users"
        description="Create accounts, assign roles, reset passwords and remove access."
        actions={
          <Button leftSection={<IconUserPlus size={16} />} onClick={() => setCreating(true)}>
            New user
          </Button>
        }
      />

      <Card withBorder padding="md">
        <TextInput
          mb="sm"
          maw={320}
          placeholder="Search by username or name"
          aria-label="Search users"
          leftSection={<IconSearch size={14} />}
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.currentTarget.value);
            setPage(1);
          }}
        />
        {users.isError && !users.data ? (
          <QueryErrorAlert error={users.error} onRetry={() => void users.refetch()} />
        ) : (
          <>
            <ScrollArea>
              <Table striped highlightOnHover miw={640} data-testid="users-table">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Username</Table.Th>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Role</Table.Th>
                    <Table.Th>Access</Table.Th>
                    <Table.Th>Last login</Table.Th>
                    <Table.Th w={60}>
                      <VisuallyHidden>Actions</VisuallyHidden>
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {users.data?.results.map((user) => (
                    <Table.Tr key={user.id} data-testid={`user-row-${user.username}`}>
                      <Table.Td fw={600}>
                        {user.username}
                        {user.id === currentUser?.id && (
                          <Text span c="dimmed" size="xs">
                            {' '}
                            (you)
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>{[user.first_name, user.last_name].filter(Boolean).join(' ') || '—'}</Table.Td>
                      <Table.Td>
                        <Badge color={ROLE_COLOR[user.role]} variant="light">
                          {user.role_label}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        {user.is_active ? (
                          <Badge color="teal" variant="dot">
                            Active
                          </Badge>
                        ) : (
                          <Badge color="gray" variant="filled">
                            Access removed
                          </Badge>
                        )}
                      </Table.Td>
                      <Table.Td>{formatDateTime(user.last_login)}</Table.Td>
                      <Table.Td>
                        {user.role === 'admin' ? (
                          <Tooltip label="Admin accounts are managed with server commands">
                            <IconLock size={16} aria-label="Protected account" />
                          </Tooltip>
                        ) : (
                          <Menu position="bottom-end" withinPortal>
                            <Menu.Target>
                              <ActionIcon variant="subtle" aria-label={`Actions for ${user.username}`}>
                                <IconDots size={16} />
                              </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                              <Menu.Item leftSection={<IconPencil size={14} />} onClick={() => setEditing(user)}>
                                Edit role / name
                              </Menu.Item>
                              <Menu.Item leftSection={<IconKey size={14} />} onClick={() => setResetting(user)}>
                                Reset password
                              </Menu.Item>
                              <Menu.Divider />
                              <Menu.Item
                                color={user.is_active ? 'red' : 'teal'}
                                leftSection={user.is_active ? <IconUserOff size={14} /> : <IconUserCheck size={14} />}
                                onClick={() => {
                                  toggleAccess.reset();
                                  setToggling(user);
                                }}
                              >
                                {user.is_active ? 'Remove access' : 'Restore access'}
                              </Menu.Item>
                            </Menu.Dropdown>
                          </Menu>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
            <Group justify="flex-end" mt="sm">
              <Pagination size="sm" total={totalPages} value={page} onChange={setPage} />
            </Group>
          </>
        )}
      </Card>

      <CreateUserModal opened={creating} onClose={() => setCreating(false)} />
      <EditUserModal user={editing} onClose={() => setEditing(null)} />
      <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />
      <ConfirmActionModal
        opened={toggling !== null}
        title={toggling?.is_active ? 'Remove access' : 'Restore access'}
        confirmLabel={toggling?.is_active ? 'Remove access' : 'Restore access'}
        color={toggling?.is_active ? 'red' : 'teal'}
        pending={toggleAccess.isPending}
        error={toggleAccess.error}
        onConfirm={confirmToggle}
        onClose={() => setToggling(null)}
      >
        <Text size="sm">
          {toggling?.is_active
            ? `${toggling.username} will be signed out immediately and will not be able to sign in. Their history (loads and unloads) is kept.`
            : `${toggling?.username} will be able to sign in again with their existing password.`}
        </Text>
      </ConfirmActionModal>
    </>
  );
}
