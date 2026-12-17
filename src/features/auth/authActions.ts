import { authService } from '@/shared/data/authService';
import type { PublicUser } from '@/shared/data/types';
import type { AppDispatch } from '@/shared/store/store';
import { libraryActions, sessionActions } from '@/shared/store/slices';

const enter = (user: PublicUser) => async (dispatch: AppDispatch) => {
  dispatch(libraryActions.loaded(await authService.loadUserData(user.id)));
  dispatch(sessionActions.signedIn(user));
};

export const restoreSession = () => async (dispatch: AppDispatch) => {
  try {
    const user = await authService.restore();
    if (user) {
      await dispatch(enter(user));
      return;
    }
  } catch {
    // Unreadable saved data: fall back to the login screen instead of hanging on the splash.
  }
  dispatch(sessionActions.signedOut());
};

export const login = (email: string, password: string) => async (dispatch: AppDispatch) =>
  dispatch(enter(await authService.login(email, password)));

export const register = (name: string, email: string, password: string) =>
  async (dispatch: AppDispatch) => dispatch(enter(await authService.register(name, email, password)));

export const logout = () => async (dispatch: AppDispatch) => {
  await authService.logout();
  dispatch(sessionActions.signedOut());
  dispatch(libraryActions.cleared());
};
