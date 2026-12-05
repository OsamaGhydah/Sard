import React, {useMemo} from 'react';
import {View, TouchableOpacity} from 'react-native';
import {createStyles} from '@/shared/ui/SearchInput/SearchInput.styles';
import SearchIcon from '@/assets/SVGs/SearchIcon';
import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import {CustomRowView, CustomTextInput} from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';

export type PropsType = {
  onPress?: () => void; // Callback for click behavior
  onChangeText?: (text: string) => void; // Callback to handle text input changes
  placeholder?: string; // Placeholder for the input field
  value?: string; // Controlled value of the input
  mode?: 'clickable' | 'input'; // Determines the behavior of the component
  searchInputStyles?: any; // Custom styles for customization
  searchSectionStyle?: any;
  iconContainerStyle?: any;
  searchIconStyle?: any;
  inputFieldStyle?: any;
  searchInputTextStyle?: any;
  dividerStyle?: any;
};

const SearchInput = ({
  searchSectionStyle,
  iconContainerStyle,
  searchIconStyle,
  inputFieldStyle,
  searchInputTextStyle,
  dividerStyle,
  onPress,
  onChangeText,
  placeholder = 'Search...',
  value = '',
  mode = 'clickable',
}: PropsType) => {

  // const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  if (mode === 'input') {
    return (
      <CustomRowView
        style={[
          styles.searchSection,
          styles.inputContainer,
          searchSectionStyle,
        ]}>
        <View style={[styles.inputIconContainer, iconContainerStyle]}>
          <SearchIcon
            style={[styles.searchIcon, searchIconStyle]}
            size={20}
            color={Colors.primary}
          />
        </View>
        <CustomTextInput
          inputContainerStyle={[styles.inputField, inputFieldStyle]}
          onChangeText={onChangeText}
          placeholder={placeholder}
          value={value}
          placeholderTextColor={Colors.black}
        />
      </CustomRowView>
    );
  }

  return (
    <TouchableOpacity onPress={onPress}>
      <CustomRowView
        style={[
          styles.searchSection,
          styles.clickableContainer,
          searchSectionStyle,
        ]}>
        <View style={styles.clickableInputText}>
          <TranslatedText
            AutoDirection={true}
            style={[styles.searchInputText, searchInputTextStyle]}>  
            {placeholder}
          </TranslatedText>
        </View>
        <View style={[styles.searchInputStyles, dividerStyle]}>
          <SearchIcon
            style={[styles.searchIcon, searchIconStyle]}
            size={20}
            color={Colors.ternary}
          />
        </View>
      </CustomRowView>
    </TouchableOpacity>
  );
};

export default SearchInput;
