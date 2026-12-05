import { Platform } from 'react-native';
import NativeFridaDetection from '../../../../specs/NativeFridaDetection';

export type FridaDetectionResult = {
  detected: boolean;
  platform: 'android' | 'ios';
  details: string[];
};

const defaultPlatform = (): 'android' | 'ios' =>
  Platform.OS === 'ios' ? 'ios' : 'android';

/**
 * Runs native Frida / runtime hooking checks via TurboModule (New Architecture).
 * Root/jailbreak detection is handled separately (e.g. jail-monkey).
 */
export async function checkFrida(): Promise<FridaDetectionResult> {
  try {
    const result = await NativeFridaDetection.isDetected();
    return {
      detected: Boolean(result?.detected),
      platform: result?.platform === 'ios' ? 'ios' : 'android',
      details: Array.isArray(result?.details)
        ? [...result.details].filter((d): d is string => typeof d === 'string')
        : [],
    };
  } catch {
    return {
      detected: false,
      platform: defaultPlatform(),
      details: ['Frida detection check failed unexpectedly'],
    };
  }
}
