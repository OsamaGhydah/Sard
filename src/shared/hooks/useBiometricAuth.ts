import { useCallback, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import {
  currentUserForFaceID,
  currentUserForFingerPrint,
} from '@/shared/lib/storageKeys';
import {
  cancelFaceID,
  cancelFingerPrint,
  enableFaceID,
  enableFingerPrint,
  loginWithFingerPrint,
} from '@/shared/store/actions/AuthActions';
import {
  checkFaceIDKey,
  checkFingerPrintKey,
  createFaceIDSignature,
  createFingerPrintSignature,
  isBiometricAvailable,
} from '@/shared/lib/biometrics';

export type BiometricType = 'TouchID' | 'FaceID' | 'Biometrics';

export type BiometricAvailabilityType =
  | { status: true; type: BiometricType }
  | { status: false };

const isFingerprintBiometry = (type: BiometricType): boolean =>
  type === 'TouchID' || type === 'Biometrics';

const getStorageKeyForType = (type: BiometricType): string =>
  isFingerprintBiometry(type)
    ? currentUserForFingerPrint
    : currentUserForFaceID;

export const parseBiometricAvailability = (
  result: Awaited<ReturnType<typeof isBiometricAvailable>>,
): BiometricAvailabilityType => {
  if (result && typeof result === 'object' && result.status) {
    return { status: true, type: result.type as BiometricType };
  }
  return { status: false };
};

export const getStoredBiometricUserId = async (): Promise<string | null> => {
  const [fingerPrintUser, faceIdUser] = await Promise.all([
    AsyncStorage.getItem(currentUserForFingerPrint),
    AsyncStorage.getItem(currentUserForFaceID),
  ]);

  const storedValue = fingerPrintUser ?? faceIdUser;
  if (!storedValue) {
    return null;
  }

  return JSON.parse(storedValue);
};

export const isBiometricEnabledForUser = async (
  userId?: string | number,
): Promise<boolean> => {
  if (!userId) {
    return false;
  }

  const availability = parseBiometricAvailability(
    await isBiometricAvailable(),
  );

  if (!availability.status) {
    return false;
  }

  const storageKey = getStorageKeyForType(availability.type);
  const storedUser = await AsyncStorage.getItem(storageKey);

  if (!storedUser) {
    return false;
  }

  return JSON.parse(storedUser) == userId;
};

export const isBiometricEnabledForLogin = async (): Promise<boolean> => {
  const availability = parseBiometricAvailability(
    await isBiometricAvailable(),
  );

  if (!availability.status) {
    return false;
  }

  const storedUserId = await getStoredBiometricUserId();
  return !!storedUserId;
};

export const performBiometricLogin = async (
  dispatch: ReturnType<typeof useDispatch>,
): Promise<boolean> => {
  const availability = parseBiometricAvailability(
    await isBiometricAvailable(),
  );

  if (!availability.status) {
    return false;
  }

  const storageKey = getStorageKeyForType(availability.type);
  const storedUser = await AsyncStorage.getItem(storageKey);

  if (!storedUser) {
    return false;
  }

  const biometricSignature = isFingerprintBiometry(availability.type)
    ? await createFingerPrintSignature()
    : await createFaceIDSignature();

  if (!biometricSignature || typeof biometricSignature === 'boolean') {
    return false;
  }

  const userId = JSON.parse(storedUser);
  dispatch(
    loginWithFingerPrint(
      +userId,
      biometricSignature.signature!,
      biometricSignature.payload,
    ),
  );

  return true;
};

export const enableBiometricAuth = async (
  dispatch: ReturnType<typeof useDispatch>,
  type: BiometricType,
): Promise<boolean> => {
  const publicKey = isFingerprintBiometry(type)
    ? await checkFingerPrintKey()
    : await checkFaceIDKey();

  if (!publicKey) {
    return false;
  }

  if (isFingerprintBiometry(type)) {
    dispatch(enableFingerPrint(publicKey as string));
  } else {
    dispatch(enableFaceID(publicKey as string));
  }

  return true;
};

export const disableBiometricAuth = async (
  dispatch: ReturnType<typeof useDispatch>,
  type: BiometricType,
): Promise<void> => {
  if (isFingerprintBiometry(type)) {
    dispatch(cancelFingerPrint());
    return;
  }

  dispatch(cancelFaceID());
};

export const useBiometricAuth = (userId?: string | number) => {
  const dispatch = useDispatch();
  const [isHardwareAvailable, setIsHardwareAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType | null>(
    null,
  );
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const refreshBiometricState = useCallback(async () => {
    const availability = parseBiometricAvailability(
      await isBiometricAvailable(),
    );

    if (!availability.status) {
      setIsHardwareAvailable(false);
      setBiometricType(null);
      setIsEnabled(false);
      return;
    }

    setIsHardwareAvailable(true);
    setBiometricType(availability.type);

    const enabled = await isBiometricEnabledForUser(userId);
    setIsEnabled(enabled);
  }, [userId]);

  const toggleBiometric = useCallback(
    async (value: boolean): Promise<boolean> => {
      if (!biometricType) {
        return false;
      }

      setIsLoading(true);

      try {
        if (value) {
          const enabled = await enableBiometricAuth(dispatch, biometricType);
          if (enabled) {
            setIsEnabled(true);
          }
          return enabled;
        }

        await disableBiometricAuth(dispatch, biometricType);
        setIsEnabled(false);
        return true;
      } finally {
        setIsLoading(false);
      }
    },
    [biometricType, dispatch],
  );

  return {
    isHardwareAvailable,
    biometricType,
    isEnabled,
    isLoading,
    refreshBiometricState,
    toggleBiometric,
  };
};
