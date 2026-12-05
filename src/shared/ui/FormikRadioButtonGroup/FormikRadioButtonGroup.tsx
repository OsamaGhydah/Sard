import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import React from 'react';
import {
  FunctionWithParamsType,
  ViewStyleType,
} from '@/shared/types/common';
import CyrcleFilledIcon from '@/assets/SVGs/CyrcleFilledIcon';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import CyrcleIcon from '@/assets/SVGs/CyrcleIcon';
import GlobalStyles, {
  insideMargin,
  outsideMargin,
} from '@/shared/theme/globalStyles';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import CustomFlatList from '@/shared/ui/CustomFlatList/CustomFlatList';
import CustomColumnView from '@/shared/ui/CustomColumnView/CustomColumnView';
import CustomText from '@/shared/ui/CustomText/CustomText';
export type ButtonItemType = {
  key: string | number;
  value: string | any;
  preValueText?: string | null | undefined;
  radioItem?: any;
  customValueLabel?: any;
};
type Props = {
  buttons: ButtonItemType[];
  useCircleButton: boolean;
  CircleButtonSize?: number;
  activeColor: string;
  tintColor: string;
  formValues: any;
  inputName: string;
  groupTitle: string;
  setFieldValue: FunctionWithParamsType;
  formErrors: any;
  formTouched: any;
  titleStyle?: ViewStyleType;
  mainContainerStyle?: ViewStyleType;
  enableScroll?: boolean;
  disabled?: boolean;
  textColer?: string;
  TouchableOpacityStyle?: any;
  dontShowValue?: any;
  horizontal?: any;
  useStatFunction?: any;
  backgroundOpacity?: boolean;
};

const FormikRadioButtonGroup = (props: Props) => {
  // // console.log(props, 'BTN GROUP');

  const renderButton = ({ item }: { item: ButtonItemType }) => {
    let Icon = CyrcleIcon;
    let IconColor = props.tintColor;
    if (props.formValues[props.inputName] === item.key) {
      Icon = CyrcleFilledIcon;
      IconColor = props.activeColor;
    }

    return (
      <TouchableOpacity
        onPress={() => {
          if (props.disabled) {
            return;
          }
          props.setFieldValue(props.inputName, item.key, true);
          props.useStatFunction ? props.useStatFunction(item) : '';
        }}
      >
        <CustomRowView
          style={[styles.mainContainer, props.TouchableOpacityStyle]}
        >
          <View
            style={
              props.formValues[props.inputName] === item.key
                ? [styles.iconContanier, { borderColor: props.activeColor }]
                : {
                    marginHorizontal: outsideMargin,
                    borderColor: props.activeColor,
                  }
            }
          >
            <Icon
              color={IconColor}
              size={
                props.formValues[props.inputName] === item.key
                  ? props.CircleButtonSize ||
                    widthPercentage(3) + heightPercentage(1)
                  : props.CircleButtonSize
                    ? props.CircleButtonSize * 1.3
                    : widthPercentage(2.5) + heightPercentage(1) * 2.5
              }
              style={{ height: '100%' }}
            />
          </View>

          {item.preValueText ? (
            <TranslatedText
              style={[
                {
                  color: props.textColer ? props.textColer : IconColor,
                  // marginHorizontal: widthPercentage(2),
                  fontSize: widthPercentage(1.7) + heightPercentage(1),
                  height: Platform.OS == 'android' ? '100%' : undefined,
                  textAlignVertical: 'center',
                  // backgroundColor: 'red',
                },
                // props.titleStyle,
              ]}
            >
              {item.preValueText}
            </TranslatedText>
          ) : (
            item.radioItem
          )}

          {props.dontShowValue ? (
            ''
          ) : (
            <View
              style={{
                justifyContent: 'center',
                // width: '100%',
                alignSelf: 'center',
                alignItems: 'center',
              }}
            >
              <CustomText
                style={[
                  {
                    color: props.textColer ? props.textColer : IconColor,
                    marginHorizontal: widthPercentage(2),
                    fontSize: widthPercentage(1.7) + heightPercentage(1),
                    width: '100%',
                    alignSelf: 'center',
                    // backgroundColor: 'blue',
                  },
                  props.titleStyle,
                ]}
              >
                {item.customValueLabel ? item.customValueLabel : item.value}
              </CustomText>
            </View>
          )}
          {props.backgroundOpacity ? (
            <View
              style={[GlobalStyles.globalBackground, styles.background]}
            ></View>
          ) : (
            <></>
          )}
        </CustomRowView>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <CustomColumnView
        style={[
          {
            width: widthPercentage(100),
            minHeight: heightPercentage((props.buttons.length + 1) * 4),
            marginVertical: outsideMargin,
          },
          props.mainContainerStyle,
        ]}
      >
        {props.groupTitle ? (
          <CustomRowView>
            <TranslatedText
              AutoDirection={true}
              style={[
                {
                  fontSize: widthPercentage(3) + heightPercentage(1),
                  color: Colors.black,
                  marginHorizontal: outsideMargin,
                  marginVertical: insideMargin,
                },
                props.titleStyle,
              ]}
            >
              {props.groupTitle}
            </TranslatedText>
          </CustomRowView>
        ) : (
          ''
        )}
        <CustomFlatList
          horizontal={props.horizontal}
          scrollEnabled={props.enableScroll === true}
          data={props.buttons}
          keyExtractor={item => item.key.toString()}
          renderItem={renderButton}
          showsHorizontalScrollIndicator={false}
        />
      </CustomColumnView>
      {props.formErrors[props.inputName] &&
        props.formTouched[props.inputName] && (
          <TranslatedText style={styles.alertText}>
            {props.formErrors[props.inputName]}
          </TranslatedText>
        )}
    </>
  );
};

const styles = StyleSheet.create({
  alertText: {
    fontSize: widthPercentage(1.5) + heightPercentage(1.5),
    marginBottom: heightPercentage(2),
    color: 'red',
  },
  iconContanier: {
    borderRadius: 180,
    borderWidth: widthPercentage(0.6),
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    marginHorizontal: outsideMargin,
  },
  background: {
    opacity: 0.8,
  },
  mainContainer: {
    width: '100%',
    flexDirection: 'row', // ✅ make it a row
    alignItems: 'center',
  },
});
export default FormikRadioButtonGroup;
