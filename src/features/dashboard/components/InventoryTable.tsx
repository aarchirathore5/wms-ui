import {
  Badge,
  Card,
  Group,
  Pagination,
  ScrollArea,
  SegmentedControl,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { useState } from 'react';

import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { formatDateTime, formatDuration, formatNumber } from '@/lib/format';

import { INVENTORY_PAGE_SIZE, type InventoryStatus, useInventory } from '../api';

export function InventoryTable() {
  const [status, setStatus] = useState<InventoryStatus>('stored');
  const [searchInput, setSearchInput] = useState('');
  const [search] = useDebouncedValue(searchInput.trim(), 300);
  const [page, setPage] = useState(1);

  const inventory = useInventory({ status, search, page });
  const totalPages = Math.max(1, Math.ceil((inventory.data?.count ?? 0) / INVENTORY_PAGE_SIZE));

  return (
    <Card withBorder padding="md">
      <Group justify="space-between" mb="sm" wrap="wrap">
        <Title order={4}>Pallet inventory</Title>
        <Group gap="xs" wrap="wrap">
          <SegmentedControl
            size="xs"
            value={status}
            onChange={(value) => {
              setStatus(value as InventoryStatus);
              setPage(1);
            }}
            data={[
              { label: 'In stock', value: 'stored' },
              { label: 'Unloaded', value: 'unloaded' },
              { label: 'All', value: 'all' },
            ]}
            aria-label="Pallet status filter"
          />
          <TextInput
            size="xs"
            placeholder="Pallet, barcode, product or location"
            aria-label="Search pallets"
            leftSection={<IconSearch size={14} />}
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.currentTarget.value);
              setPage(1);
            }}
          />
        </Group>
      </Group>

      {inventory.isError && !inventory.data ? (
        <QueryErrorAlert error={inventory.error} onRetry={() => void inventory.refetch()} />
      ) : (
        <>
          <ScrollArea>
            <Table striped highlightOnHover miw={720} data-testid="inventory-table">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Location</Table.Th>
                  <Table.Th>Pallet</Table.Th>
                  <Table.Th>Barcode</Table.Th>
                  <Table.Th>Product</Table.Th>
                  <Table.Th ta="right">Qty</Table.Th>
                  <Table.Th>Loaded</Table.Th>
                  <Table.Th>Status</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody style={{ opacity: inventory.isPlaceholderData ? 0.6 : 1 }}>
                {inventory.data?.results.map((pallet) => (
                  <Table.Tr key={pallet.id}>
                    <Table.Td fw={600}>{pallet.location}</Table.Td>
                    <Table.Td style={{ whiteSpace: 'nowrap' }}>{pallet.pallet_number}</Table.Td>
                    <Table.Td>
                      <Text size="xs" ff="monospace">
                        {pallet.barcode}
                      </Text>
                    </Table.Td>
                    <Table.Td>{pallet.product_name}</Table.Td>
                    <Table.Td ta="right">{formatNumber(pallet.quantity)}</Table.Td>
                    <Table.Td>{formatDateTime(pallet.loaded_at)}</Table.Td>
                    <Table.Td>
                      {pallet.status === 'stored' ? (
                        <>
                          <Badge color="red" variant="light">
                            Stored
                          </Badge>
                          <Text size="xs" c="dimmed">
                            for {formatDuration(pallet.loaded_at)}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Badge color="gray" variant="light">
                            Unloaded
                          </Badge>
                          <Text size="xs" c="dimmed">
                            {formatDateTime(pallet.unloaded_at)}
                          </Text>
                        </>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
                {inventory.data?.results.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={7}>
                      <Text c="dimmed" ta="center" py="md">
                        No pallets match.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
          <Group justify="space-between" mt="sm">
            <Text size="xs" c="dimmed">
              {formatNumber(inventory.data?.count ?? 0)} pallets
            </Text>
            <Pagination size="sm" total={totalPages} value={page} onChange={setPage} />
          </Group>
        </>
      )}
    </Card>
  );
}
