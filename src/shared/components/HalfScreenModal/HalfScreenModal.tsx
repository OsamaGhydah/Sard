import React, { useEffect } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import styles from '@/shared/components/HalfScreenModal/HalfScreenModal.styles';
import XIcon from '@/assets/SVGs/XIcon';
import { iconColor } from '@/shared/layout/SearchLayout/SearchLayout.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FunctionType } from '@/shared/types/common';
import { textSize } from '@/shared/theme/globalStyles';
import { CustomRowView } from '@/shared/ui';

export type PropsType = {
  children?: any;
  modalView?: any;
  modalVisible?: boolean;
  setModalVisible?: any;
  modalHeader?: string;
  fontStyle?: any;
  onCloseModal: FunctionType;
  fixedSection?: any;
};

const HalfScreenModal = (props: PropsType) => {
  useEffect(() => {
    if (!props.modalVisible) {
      // debugger
      props.onCloseModal();
    }
  }, [props.modalVisible]);

  return (
    <>
      {props.modalVisible ? (
        <View style={styles.centeredView}>
          <Modal
            animationType="slide"
            transparent={true}
            visible={props.modalVisible}
            onRequestClose={() => {
              props.setModalVisible(!props.modalVisible);
            }}>
            <View style={styles.centeredView}>
              <View style={[styles.modalView, props.modalView]}>
                <CustomRowView style={[styles.modalHeaderContainer]}>
                  <TranslatedText style={[styles.fontStyle, props.fontStyle]}>
                    {props.modalHeader}
                  </TranslatedText>
                  <Pressable
                    style={[styles.fontStyle, props.fontStyle]}
                    onPress={() => props.setModalVisible(!props.modalVisible)}>
                    <XIcon color={iconColor} size={textSize} />
                  </Pressable>
                </CustomRowView>

                {props?.fixedSection}

                <ScrollView
                  style={styles.ScrollView}
                  showsVerticalScrollIndicator={false}>
                  {props?.children}
                </ScrollView>
              </View>
            </View>
          </Modal>
        </View>
      ) : null}
    </>
  );
};

export default HalfScreenModal