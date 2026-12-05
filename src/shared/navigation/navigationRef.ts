import { NavigationContainerRef } from '@react-navigation/native';
let navigationRef: NavigationContainerRef<any> | null = null;

let navigationReadyPromise: Promise<void> | null = null;
let navigationReadyResolve: (() => void) | null = null;

export const setNavigationRef = (ref: NavigationContainerRef<any> | null) => {
  navigationRef = ref;
};

export const navigate = (name: string, params?: object) => {
  navigationRef?.navigate(name, params);
};
