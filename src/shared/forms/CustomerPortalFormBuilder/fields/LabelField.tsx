import React, { useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { arCultureId, CultureId } from '@/shared/config/env';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomImage, CustomRowView } from '@/shared/ui';
import { labelType } from '@/shared/forms/CustomerPortalFormBuilder/FormFieldEnum';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';

interface TextInputFieldProps {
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

const LabelField = ({
  item,
  key,
  Attributes,
  fieldName
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      <CustomRowView>
        {item.labelType === labelType.image ?
          <CustomImage
            source={{ uri: item.imageUrl }}
            // source={require('@/assets/images/Banner_Img.png')}
            style={[
              styles.lableImage,
            ]}
          />
          : <TranslatedText
            AutoDirection={true}
            style={[
              styles.labelField,
              CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}>
            {item?.value}
          </TranslatedText>}
      </CustomRowView>
    </View>
  );
};



export default LabelField;
