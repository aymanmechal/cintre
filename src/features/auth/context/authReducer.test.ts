import { describe, expect, it } from 'vitest';
import { AuthStatus } from '../constants/auth';
import { AuthActionType, authReducer, INITIAL_AUTH_STATE } from './authReducer';

const LEA = { id: 'user-1', email: 'lea@mail.fr', nickname: 'Léa' };
const SIGNED_IN = authReducer(INITIAL_AUTH_STATE, { type: AuthActionType.UserChanged, user: LEA });

describe('authReducer', () => {
  it('retient la personne connectée', () => {
    expect(SIGNED_IN).toEqual({ status: AuthStatus.SignedIn, user: LEA, hasSignedOut: false });
  });

  it('ne confond pas une session perdue avec une déconnexion demandée', () => {
    const lost = authReducer(SIGNED_IN, { type: AuthActionType.UserChanged, user: null });
    expect(lost).toEqual({ status: AuthStatus.SignedOut, user: null, hasSignedOut: false });
  });

  it('retient qu’on a demandé à se déconnecter, jusqu’à la prochaine connexion', () => {
    const asked = authReducer(SIGNED_IN, { type: AuthActionType.SignOutRequested });
    const left = authReducer(asked, { type: AuthActionType.UserChanged, user: null });
    expect(left.hasSignedOut).toBe(true);
    const back = authReducer(left, { type: AuthActionType.UserChanged, user: LEA });
    expect(back.hasSignedOut).toBe(false);
  });
});
