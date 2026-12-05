import React, { useMemo } from 'react';
import {
  TouchableOpacity,
  StyleProp,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import GlobalStyles, { textSize } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/PrimaryButton/PrimaryButton.styles';

export type PropsType = {
  onPress?: () => void;
  name?: string;
  style?: any;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  loading?: boolean;
  children?: React.ReactNode;
  hideButton?: boolean;
};

export default function PrimaryButton({
  onPress,
  name,
  style,
  textStyle,
  disabled,
  loading,
  children,
  hideButton,
}: PropsType) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const getFontSize = (
    text: string,
    baseSize: number,
    maxLength = 18,
    minSize = baseSize * 0.75,
  ) => {
    if (!text) return baseSize;

    if (text.length <= maxLength) return baseSize;

    const scale = maxLength / text.length;
    return Math.max(baseSize * scale, minSize);
  };

  if (hideButton) return null;
  return (
    <TouchableOpacity
      disabled={disabled || loading}
      style={
        !disabled
          ? [styles.buttonContainer, GlobalStyles.globalButton1, style]
          : [styles.buttonContainer, style, styles.disabledButton]
      }
      onPress={onPress}
      activeOpacity={0.8}
    >
      {loading ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator size="small" color={Colors.white || '#fff'} />
        </View>
      ) :
       (
        <>
          {children}
          {name ? (
            <View style={styles.labelContainer}>
              <TranslatedText
                numberOfLines={2}
                style={[
                  styles.textStyle,
                  {
                    fontSize: getFontSize(name, textSize),
                    width: '100%',
                    textAlign: 'center',
                  },
                  textStyle,
                ]}
              >
                {name}
              </TranslatedText>
            </View>
          ) : null}
        </>
      )

      }
    </TouchableOpacity>
  );
}
