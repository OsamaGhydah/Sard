import { TouchableOpacity, View, Modal, ScrollView, Platform } from 'react-native';
import styles from '@/shared/ui/PopUp/PopUp.styles';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import IconButton from '@/shared/ui/IconButton/IconButton';
import XmarkIcon from '@/assets/SVGs/XmarkIcon';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import Loader from '@/shared/ui/Loader/Loader';
import { mainpadding, textSize } from '@/shared/theme/globalStyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomText from '@/shared/ui/CustomText/CustomText';
import Fonts from '@/shared/theme/typography';
import { CultureId, arCultureId } from '@/shared/config/env';
import React from 'react';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import { FunctionType } from '@/shared/types/common';

export type PropsType = {
  show?: boolean;
  setShow?: any;
  mainView?: any;
  title?: string;
  hiddenTitleView?: boolean;
  bottomView?: any;
  showBottomView?: boolean;
  scrollEnabled?: boolean;
  modalContent?: any;
  loading?: any;
  showMessage?: boolean;
  messageType?: any;
  messageText?: string;
  messageStyle?: any;
  infoViewStyle?: any;
  onCloseModal?: FunctionType;
};

type ColorsType = {
  success: string;
  info: string;
  warning: string;
  danger: string;
};

export default function PopUp(props: PropsType) {
  const insets = useSafeAreaInsets();

  const colors: any = {
    success: '#25c879',
    info: '#75a4f6',
    warning: '#ff9398',
    danger: '#F0443F',
  };

  return (
    <>
      <Modal
        animationType="fade"
        transparent={true}
        visible={props.show}
        onRequestClose={() => {
          // props.setShow(false);
        }}
      >
        {props.showMessage ? (
          <CustomRowView
            style={[
              {
                backgroundColor: props.messageType
                  ? colors[`${props.messageType}`]
                  : colors['success'],
                height: Platform.OS == 'android' ? hp(8) : hp(8) + insets.top,
                justifyContent: 'center',
                paddingHorizontal: mainpadding,
              },
              props.messageStyle,
            ]}
          >
            <CustomText style={{ fontSize: textSize, color: Colors.white }}>
              {props.messageText}
            </CustomText>
          </CustomRowView>
        ) : (
          ''
        )}
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.modalContent,
              props.modalContent ? props.modalContent : {},
            ]}
          >
            {props.hiddenTitleView ? (
              <></>
            ) : (
              <CustomRowView style={styles.topView}>
                <TranslatedText
                  style={[
                    styles.title,
                    CultureId == arCultureId
                      ? {}
                      : { fontFamily: Fonts.ternary },
                  ]}
                >
                  {props.title}
                </TranslatedText>

                <IconButton
                  onPress={() => {
                    props.setShow && props.setShow(false);
                    props.onCloseModal && props.onCloseModal();
                  }}
                  name={
                    <XmarkIcon
                      size={hp(2.2) + wp(2.2)}
                      color={Colors.primary}
                    ></XmarkIcon>
                  }
                ></IconButton>
              </CustomRowView>
            )}
            {props.scrollEnabled ? (
              <ScrollView contentContainerStyle={styles.scrollContent}>
                {props.mainView}
              </ScrollView>
            ) : (
              <View style={[styles.infoView, props.infoViewStyle]}>
                {props.mainView}
              </View>
            )}

            {props.showBottomView ? (
              <View style={styles.bottomView}>{props.bottomView}</View>
            ) : (
              <></>
            )}

            <TouchableOpacity
              style={styles.container}
              activeOpacity={1}
              onPressOut={() => {
                props.setShow(false);
              }}
              onPressIn={() => {
                // // console.log(55);
              }}
            ></TouchableOpacity>
          </View>
          <Loader color="white" loading={props.loading} />
        </View>
      </Modal>
    </>
  );
}

// <Modal
// animationType="fade"
// transparent={true}
// visible={props.show}
// onRequestClose={() => {props.setShow(false)}}
// >

// <TouchableOpacity
// style={styles.container}
// activeOpacity={1}
// onPressOut={() => {props.setShow(false)}}
// onPressIn={()=>{// // console.log(55)}}
// >

// <TouchableWithoutFeedback >

// <View style={styles.mainContainer}>

// {props.hiddenTitleView?
// <></>:<View style={styles.topView}>

// <TranslatedText style={[styles.title,CultureId == arCultureId?{}:{fontFamily:Fonts.ternary}]}>{props.title}</TranslatedText>

// <IconButton onPress={()=>props.setShow(false)} name={<XmarkIcon size={hp(2.2)+wp(2.2)} color={Colors.primary}></XmarkIcon>}></IconButton>

// </View>}

// <View style={styles.infoView}>

// {props.mainView}

// </View>

// {props.showBottomView?
// <View style={styles.bottomView}>

// {props.bottomView}

// </View>:<></>}

// </View>

// </TouchableWithoutFeedback>

// </TouchableOpacity>

// </Modal>
