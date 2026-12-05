// Access point to the Redux store for shared/ and features/.
//
// The store itself is created in app/store/StoreConfig.ts, which:
//   1. augments `RootState` below with every slice (see app/store/reducers/index.ts), and
//   2. calls `registerStore(store)` right after creating it.
// This keeps the dependency direction app -> features -> shared.
import type { Dispatch, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { useNavigation } from '@react-navigation/native';

/** Shape of the whole Redux state. Filled in by app/store via module augmentation. */
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface RootState {}

export type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction> & Dispatch<UnknownAction>;

type RegisteredStore = {
  getState: () => RootState;
  dispatch: AppDispatch;
  subscribe: (listener: () => void) => () => void;
};

let registered: RegisteredStore | null = null;

export function registerStore(s: RegisteredStore) {
  registered = s;
}

function current(): RegisteredStore {
  if (!registered) {
    throw new Error('Redux store is not registered yet. Import app/store/StoreConfig before using the store.');
  }
  return registered;
}

/** Same API as the Redux store, resolved lazily so shared/ never imports app/. */
const store: RegisteredStore = {
  getState: () => current().getState(),
  dispatch: ((action: any) => current().dispatch(action)) as AppDispatch,
  subscribe: listener => current().subscribe(listener),
};

export const storeDispatch: AppDispatch = store.dispatch;
export const storeState = (): RootState => store.getState();
export const useAppNavigation = () => useNavigation;

export default store;
