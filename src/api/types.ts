/**
 * Friendly aliases over the generated OpenAPI types.
 *
 * Every API shape used by the UI comes from the backend's schema
 * (src/api/schema.gen.ts), so a contract change on the server surfaces here as
 * a compile error instead of a runtime surprise.
 */
import type { components } from './schema.gen';

type Schemas = components['schemas'];

export type Capability = Schemas['CapabilitiesEnum'];
export type Role = Schemas['RoleEnum'];
export type AssignableRole = Schemas['AssignableRoleEnum'];
export type CurrentUser = Schemas['CurrentUser'];
export type LoginRequest = Schemas['LoginRequest'];
export type TokenPairResponse = Schemas['TokenPairResponse'];
export type TokenRefresh = Schemas['TokenRefresh'];

export type User = Schemas['User'];
export type UserCreateRequest = Schemas['UserCreateRequest'];
export type UserUpdateRequest = Schemas['PatchedUserUpdateRequest'];
export type SetPasswordRequest = Schemas['SetPasswordRequest'];

export type Location = Schemas['Location'];
export type LocationKind = Schemas['LocationKindEnum'];
export type Pallet = Schemas['Pallet'];
export type PalletDetail = Schemas['PalletDetail'];
export type PalletMovement = Schemas['PalletMovement'];
export type LoadPalletRequest = Schemas['LoadPalletRequest'];
export type Movement = Schemas['Movement'];
export type Shuttle = Schemas['Shuttle'];
export type ShuttleStatus = Schemas['ShuttleStatusEnum'];

export type WarehouseSummary = Schemas['WarehouseSummary'];
export type DailyOccupancy = Schemas['DailyOccupancy'];

export interface Paginated<T> {
  count: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}
