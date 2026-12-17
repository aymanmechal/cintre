import { AuthStatus } from '../constants/auth';
import type { AuthUser } from '../types/auth';

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  hasSignedOut: boolean;
}

export enum AuthActionType {
  UserChanged = 'userChanged',
  SignOutRequested = 'signOutRequested',
}

export type AuthAction =
  | { type: AuthActionType.UserChanged; user: AuthUser | null }
  | { type: AuthActionType.SignOutRequested };

export const INITIAL_AUTH_STATE: AuthState = {
  status: AuthStatus.Loading,
  user: null,
  hasSignedOut: false,
};

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case AuthActionType.UserChanged:
      return {
        status: action.user ? AuthStatus.SignedIn : AuthStatus.SignedOut,
        user: action.user,
        hasSignedOut: action.user ? false : state.hasSignedOut,
      };
    case AuthActionType.SignOutRequested:
      return { ...state, hasSignedOut: true };
  }
}
