import React, { useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import { CustomImage, CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CultureId, arCultureId } from '@/shared/config/env';
import Fonts from '@/shared/theme/typography';
import { labelType } from '@/shared/forms/FormBuilder/FormFieldEnum';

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
  fieldState
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


  return (
    <>
      {fieldState.visible  && <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
        <CustomRowView>
          {item.labelType === labelType.image ?
            <CustomImage
              source={{ uri: item.imageUrl }}
              // source={require('@/assets/images/Banner_Img.png')}
              style={[
                styles.lableImage,
              ]}
            />
            :
            item?.extraInformation?.DynamicAPI ?
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.labelField,
                  CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}>
                {fieldState.value}
              </TranslatedText>
              :
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.labelField,
                  CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}>
                {item?.value}
              </TranslatedText>
          }


          {/* <CustomText>{item.controlName}</CustomText> */}
        </CustomRowView>
      </View>}
    </>
  );
};



export default LabelField;
