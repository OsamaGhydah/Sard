import { checkFrida } from '@/shared/lib/security/FridaDetection';
import { devLog } from '@/shared/utils/logger';

export type SecurityBlockReason = 'FRIDA_DETECTED';

export type StartupSecurityResult = {
  blocked: boolean;
  reason?: SecurityBlockReason;
};

/**
 * Startup security gate: Frida / hooking only (SSL pinning and root/jailbreak are separate).
 */
export async function runStartupSecurityChecks(): Promise<StartupSecurityResult> {
  const frida = await checkFrida();

  if (frida.detected) {
    if (__DEV__) {
      devLog('[Security] Frida or runtime hooking detected:', frida.details);
      return { blocked: false }; // log only; never block a dev build
    }
    return { blocked: true, reason: 'FRIDA_DETECTED' };
  }

  return { blocked: false };
}
