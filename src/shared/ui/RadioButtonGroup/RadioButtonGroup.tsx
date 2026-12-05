import { View, TouchableOpacity, Platform } from 'react-native';
import React, { useMemo } from 'react';
import CyrcleFilledIcon from '@/assets/SVGs/CyrcleFilledIcon';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CyrcleIcon from '@/assets/SVGs/CyrcleIcon';
import GlobalStyles, { insideMargin, textSize } from '@/shared/theme/globalStyles';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import CustomFlatList from '@/shared/ui/CustomFlatList/CustomFlatList';
import CustomColumnView from '@/shared/ui/CustomColumnView/CustomColumnView';
import CustomText from '@/shared/ui/CustomText/CustomText';
import { RadioButtonGroupPropsType } from '@/shared/ui/RadioButtonGroup/RadioButtonGroup.types';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/RadioButtonGroup/RadioButtonGroup.styles';


const RadioButtonGroup = (props: RadioButtonGroupPropsType) => {
  const renderButton = ({ item }: { item: any }) => {
    let Icon = CyrcleIcon;
    let IconColor = props.tintColor;
    if (props.formValue === item[`${props.listKey}`]) {
      Icon = CyrcleFilledIcon;
      IconColor = props.activeColor;
    }
    return (
      <TouchableOpacity
        onPress={() => {
          if (props.disabled) {
            return;
          }
          props.setFieldValue(item);
          props.useStatFunction ? props.useStatFunction(item) : '';
        }}>
        <CustomRowView
          style={[
            styles.mainContainer,
            props.TouchableOpacityStyle,
          ]}
        >
          <View
            style={
              props.formValue === item[`${props.listKey}`]
                ? [styles.activeIconContanier, { borderColor: props.activeColor }]
                : styles.iconContanier
            }>
            <Icon
              color={IconColor}
              size={
                props.formValue === item[`${props.listKey}`]
                  ? props.CircleButtonSize ||
                  widthPercentage(.5) + heightPercentage(.5)
                  : props.CircleButtonSize
                    ? props.CircleButtonSize * 1.3
                    : widthPercentage(.8) + heightPercentage(.8) * 1.8
              }
              style={{ height: '100%' }}
            />
          </View>

          {item.preValueText ? (
            <TranslatedText
              style={[
                {
                  marginHorizontal: insideMargin,
                  color: props.textColer ? props.textColer : IconColor,
                  fontSize: textSize,
                  height: Platform.OS == 'android' ? '100%' : undefined,
                  textAlignVertical: 'center',
                  backgroundColor: 'green'
                },
                props.labelStyle,
              ]}>
              {item.preValueText}
            </TranslatedText>
          ) : (
            item.radioItem
          )}

          {props.dontShowValue ? (
            ''
          ) : (

            <View style={{
              justifyContent: 'center', width: '100%', alignSelf: 'center', alignItems: 'center', marginHorizontal: insideMargin

            }}>
              <CustomText
                style={[
                  {
                    color: props.textColer ? props.textColer : IconColor,
                    fontSize: widthPercentage(2.5) + heightPercentage(1),
                    width: '100%',
                    alignSelf: 'center'
                  },
                  props.labelStyle,
                ]}>
                {item.customValueLabel ? item.customValueLabel : item[`${props.listValue}`]}
              </CustomText>
            </View>

          )}
          {props.backgroundOpacity ? (
            <View style={[GlobalStyles.globalBackground, styles.background]}></View>
          ) : (
            <></>
          )}

        </CustomRowView>

      </TouchableOpacity>

    );
  };



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);
  

  
  return (
    <>
      <CustomColumnView
        style={[
          {
            width: '100%',
            minHeight: heightPercentage((props.buttons?.length + 1) * 3),
            // marginVertical: outsideMargin,
          },
          props.mainContainerStyle,
          // {
          //   backgroundColor:'red'
          // }
        ]}>
        {props.label ? (
          <CustomRowView>
            <TranslatedText
              AutoDirection={true}
              style={[
                {
                  fontSize: widthPercentage(3) + heightPercentage(1),
                  color: Colors.black,
                  marginVertical: insideMargin
                },
                props.labelStyle,
              ]}>
              {props.label}
            </TranslatedText>
          </CustomRowView>
        ) : (
          ''
        )}
        <CustomFlatList
          horizontal={props.horizontal}
          scrollEnabled={props.enableScroll == true}
          data={props.buttons}
          keyExtractor={(item: any) => item[`${props.listKey}`]?.toString()}
          renderItem={renderButton}
          showsHorizontalScrollIndicator={false}
        />
      </CustomColumnView>
      {props.formErrors &&
        props.formTouched && (
          <TranslatedText style={styles.alertText}>
            {props.formErrors}
          </TranslatedText>
        )}
    </>
  );
};

export default RadioButtonGroup;
