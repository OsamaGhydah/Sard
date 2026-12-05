import React, { useMemo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import useColors from '@/shared/hooks/useColors';
import useLanguageSwitch from '@/shared/hooks/useLanguageSwitch';
import { createStyles } from '@/shared/ui/Header/Header.styles';

// Building blocks for a header's leftComponent, e.g. bell (or cart) + language:
//   leftComponent={<>
//     <HeaderIconButton onPress={...}><BellIconWithBadge .../></HeaderIconButton>
//     <LanguageButton />
//   </>}

export const LanguageButton = () => {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { nextLanguage, toggleLanguage } = useLanguageSwitch();

  return (
    <TouchableOpacity
      style={styles.languageButton}
      onPress={toggleLanguage}
      accessibilityRole="button"
    >
      {/* Written in its own language, so not translated. */}
      <Text style={styles.languageText}>{nextLanguage.label}</Text>
      <BrandIcon
        name="globe"
        size={styles.languageText.fontSize * 1.5}
        color={Colors.secondary}
      />
    </TouchableOpacity>
  );
};

type HeaderIconButtonProps = {
  onPress: () => void;
  accessibilityLabel?: string;
  children: React.ReactNode;
};

// Round outlined button for a header icon (bell, cart, ...).
export const HeaderIconButton = ({
  onPress,
  accessibilityLabel,
  children,
}: HeaderIconButtonProps) => {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <TouchableOpacity
      style={styles.iconButton}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </TouchableOpacity>
  );
};
