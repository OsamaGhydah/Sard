import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export type FridaDetectionResult = {
  detected: boolean;
  platform: 'android' | 'ios';
  details: ReadonlyArray<string>;
};

export interface Spec extends TurboModule {
  /** Frida / runtime hooking scan (not root/jailbreak). */
  isDetected(): Promise<FridaDetectionResult>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeFridaDetection');
