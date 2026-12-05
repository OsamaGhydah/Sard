import React, { useEffect, useRef } from 'react';
import FlashMessage, { FlashMessageManager } from 'react-native-flash-message';

/**
 * A React Native `Modal` is rendered in its own native window, so snackbars
 * shown by the app-root `<FlashMessage />` are painted *behind* the modal and
 * end up dimmed by its backdrop (or hidden entirely).
 *
 * Mounting this inside a `Modal` registers a second FlashMessage instance and
 * "holds" it as the default target, so `openSnackBar` / `showMessage` render
 * on top of the modal. The previous instance is restored on unmount.
 */
export default function ModalFlashMessage({ visible }: { visible: boolean }) {
  const flashRef = useRef<FlashMessage>(null);

  // The runtime export is the manager singleton; its typings declare a class.
  const manager = FlashMessageManager as unknown as {
    hold: (instance: any) => void;
    unhold: () => void;
  };

  useEffect(() => {
    if (!visible) return;
    const instance = flashRef.current;
    if (!instance) return;

    manager.hold(instance);
    return () => manager.unhold();
  }, [visible, manager]);

  return <FlashMessage ref={flashRef} position="top" />;
}
