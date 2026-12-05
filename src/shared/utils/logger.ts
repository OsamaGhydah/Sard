import { RunningMode } from '@/shared/config/env';

export const devLog = (...args: any[]) => {
  // __DEV__
  if (RunningMode === 'Development') {
    // eslint-disable-next-line no-console
    console.log(...args);
  }
};
