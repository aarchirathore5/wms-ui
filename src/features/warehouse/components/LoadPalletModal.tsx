import { Alert, Button, Group, Modal, NumberInput, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { type KeyboardEvent, useRef, useState } from 'react';

import { errorMessage } from '@/api/errors';
import type { Pallet } from '@/api/types';
import { applyServerFieldErrors, zodValidator } from '@/lib/forms';

import { useLoadPallet } from '../api';
import { MAX_QUANTITY, loadPalletSchema, type LoadPalletValues } from '../schemas';

interface LoadPalletModalProps {
  opened: boolean;
  initialLocation: string | null;
  freeLocations: readonly string[];
  onClose: () => void;
  onLoaded: (pallet: Pallet) => void;
}

export function LoadPalletModal({ opened, initialLocation, ...rest }: LoadPalletModalProps) {
  return (
    <Modal opened={opened} onClose={rest.onClose} title="Load pallet" centered size="lg">
      {/* Mounting the form only while open (keyed by destination) gives every
          dialog a fresh form state without any manual reset logic. */}
      {opened && <LoadPalletForm key={initialLocation ?? 'none'} initialLocation={initialLocation} {...rest} />}
    </Modal>
  );
}

function LoadPalletForm({
  initialLocation,
  freeLocations,
  onClose,
  onLoaded,
}: Omit<LoadPalletModalProps, 'opened'>) {
  const loadPallet = useLoadPallet();
  const productRef = useRef<HTMLInputElement>(null);
  const [formError, setFormError] = useState<unknown>(null);

  const form = useForm<LoadPalletValues>({
    mode: 'controlled',
    initialValues: {
      pallet_number: '',
      barcode: '',
      product_name: '',
      quantity: '' as unknown as number, // empty until the user types
      location: initialLocation ?? '',
    },
    validate: zodValidator(loadPalletSchema),
  });

  const destination = form.values.location;
  // Another session may take the chosen location while this dialog is open:
  // the map keeps polling, so warn before the user even submits.
  const destinationTaken = destination !== '' && !freeLocations.includes(destination);
  const options = destinationTaken ? [destination, ...freeLocations] : [...freeLocations];

  const handleSubmit = form.onSubmit((values) => {
    setFormError(null);
    loadPallet.mutate(loadPalletSchema.parse(values), {
      onSuccess: (pallet) => {
        notifications.show({
          color: 'green',
          title: 'Pallet loaded',
          message: `${pallet.pallet_number} was transferred from A1 to ${pallet.location}.`,
        });
        onLoaded(pallet);
      },
      // Field problems (e.g. "location occupied") go next to the input;
      // anything else (shuttle unavailable, network) becomes a form-level alert.
      onError: (error) => {
        if (!applyServerFieldErrors(form, error)) setFormError(error);
      },
    });
  });

  // Barcode scanners "type" the code followed by Enter. Treat that Enter as
  // "next field" instead of submitting a half-filled form.
  const handleBarcodeKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      productRef.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack>
        <Group grow align="flex-start" wrap="wrap">
          <TextInput
            label="Pallet number"
            placeholder="PLT-01234"
            required
            data-autofocus
            autoComplete="off"
            {...form.getInputProps('pallet_number')}
          />
          <TextInput
            label="Barcode"
            placeholder="Scan or type"
            required
            autoComplete="off"
            onKeyDown={handleBarcodeKeyDown}
            {...form.getInputProps('barcode')}
          />
        </Group>
        <TextInput
          ref={productRef}
          label="Item / product name"
          placeholder="e.g. Steel fasteners M8"
          required
          {...form.getInputProps('product_name')}
        />
        <Group grow align="flex-start" wrap="wrap">
          <NumberInput
            label="Quantity"
            required
            min={1}
            max={MAX_QUANTITY}
            allowDecimal={false}
            allowNegative={false}
            thousandSeparator=","
            {...form.getInputProps('quantity')}
          />
          <Select
            label="Destination location"
            placeholder={freeLocations.length ? 'Choose a free location' : 'Warehouse is full'}
            required
            searchable
            data={options}
            nothingFoundMessage="No free location matches"
            comboboxProps={{ withinPortal: true }}
            {...form.getInputProps('location')}
            error={
              form.errors.location ??
              (destinationTaken ? `${destination} was just taken. Choose another location.` : undefined)
            }
          />
        </Group>

        {formError != null && (
          <Alert color="red" title="Load failed" role="alert">
            {errorMessage(formError)}
          </Alert>
        )}

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} disabled={loadPallet.isPending}>
            Cancel
          </Button>
          <Button type="submit" loading={loadPallet.isPending} disabled={destinationTaken}>
            Load pallet
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
