import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';
import { MapPage } from './support/pages';

/** The brief: changes from another session must appear within five seconds. */
const FIVE_SECONDS = 5_000;

test('another session sees a load and an unload within five seconds', async ({ browser, stock }) => {
  // Two independent browser sessions, as two different people would have.
  const technicianContext = await browser.newContext({ storageState: storageStatePath('technician') });
  const auditorContext = await browser.newContext({ storageState: storageStatePath('auditor') });
  try {
    const technician = new MapPage(await technicianContext.newPage());
    const auditor = new MapPage(await auditorContext.newPage());
    await Promise.all([technician.goto(), auditor.goto()]);

    const pallet = await stock.plan();
    await expect(auditor.cell(pallet.location)).toHaveAttribute('data-state', 'free');

    // Technician loads through the UI...
    await technician.openLoadDialog();
    await technician.fillLoadForm(pallet);
    await technician.submitLoad();
    await expect(technician.cell(pallet.location)).toHaveAttribute('data-state', 'occupied');

    // ...and the auditor's untouched page catches up within the deadline.
    await expect(auditor.cell(pallet.location)).toHaveAttribute('data-state', 'occupied', {
      timeout: FIVE_SECONDS,
    });
    await expect(auditor.cell(pallet.location)).toContainText(pallet.palletNumber);

    await technician.unloadSelected();
    await expect(auditor.cell(pallet.location)).toHaveAttribute('data-state', 'free', {
      timeout: FIVE_SECONDS,
    });
  } finally {
    await Promise.all([technicianContext.close(), auditorContext.close()]);
  }
});
