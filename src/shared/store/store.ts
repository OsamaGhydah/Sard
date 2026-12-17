import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { librarySlice, sessionSlice } from './slices';
import { authService } from '@/shared/data/authService';

const store = configureStore({
  reducer: {
    session: sessionSlice.reducer,
    library: librarySlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Save the signed-in user's library and preferences whenever they change.
let lastSaved: unknown = null;
store.subscribe(() => {
  const { session, library } = store.getState();
  if (session.user && library.loaded && library !== lastSaved) {
    lastSaved = library;
    authService
      .saveUserData(session.user.id, { library: library.library, preferences: library.preferences })
      .catch(() => {});
  }
});

export default store;
