// components/formFields/LinkButtonField.tsx
import React, { useMemo, useRef } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';

interface LinkButtonFieldProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  fieldState: any;
  key: any;
  Attributes: any;

}

const LinkButtonField = ({
  item,
  key,
  Attributes,
}: LinkButtonFieldProps) => {



  const inputRef = useRef<TextInput>(null);




  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const openInBrowser = () => {
    // if (Platform.OS === 'android') {
    //   Linking.openURL(`${url}`)
    //     .catch(() => Linking.openURL(url));
    // }else if (Platform.OS === 'ios') {
    //   // Open Safari using a custom scheme
    //   const safariURL = `http://${url.replace(/^https?:\/\//, '')}`;
    //   Linking.openURL(safariURL);
    // } else {
    //   // Fallback for other platforms
    //   Linking.openURL(url);
    // }
    Linking.openURL(item.url);
  };



  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      <PrimaryButton
        style={[styles.LinkButton, item?.ButtonStyle]}
        onPress={openInBrowser}
        name={item?.label}
        textStyle={[styles.LinkButtonText, item?.textStyle]}
      />
    </View>
  );
};



export default LinkButtonField;
