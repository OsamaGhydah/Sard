import {useFocusEffect} from '@react-navigation/native';
import {useCallback, useState} from 'react';
import {Keyboard} from 'react-native';
import { devLog } from '@/shared/utils/logger';

export default function useKeyboardStatus() {
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const showSub = Keyboard.addListener('keyboardDidShow', () =>
        setIsKeyboardVisible(true),
      );
      const hideSub = Keyboard.addListener('keyboardDidHide', () =>
        setIsKeyboardVisible(false),
      );

      return () => {
        devLog('CleanUp Keyboard Listener');

        showSub.remove();
        hideSub.remove();
      };
    }, []),
  );

  return isKeyboardVisible;
}
