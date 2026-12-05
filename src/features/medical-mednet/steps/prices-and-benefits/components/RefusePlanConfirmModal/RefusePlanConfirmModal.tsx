import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { widthPercentage } from '@/shared/utils/dimensions';
import { PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';

type Props = {
  visible: boolean;
  isRTL: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const SIDE_PADDING = widthPercentage(5);
const CONTENT_PADDING = widthPercentage(5);
const TEXT_SPACING = widthPercentage(3);
const BUTTONS_SPACING = widthPercentage(5);

export default function RefusePlanConfirmModal({
  visible,
  isRTL,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        // Non-dismissible modal (Android hardware back)
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TranslatedText
            style={[styles.title, isRTL ? styles.textRight : styles.textLeft]}
          >
            Leave this journey?
          </TranslatedText>

          <TranslatedText
            style={[
              styles.description,
              isRTL ? styles.textRight : styles.textLeft,
            ]}
          >
            If you refuse this plan, you’ll exit the medical insurance journey.
            You can start again anytime.
          </TranslatedText>

          <View style={styles.buttons}>
            <PrimaryButton
              name="Refuse & exit"
              style={[sharedStyles.refuseBtnModal, styles.destructiveBtn]}
              onPress={onConfirm}
            />
            <PrimaryButton
              name="Stay"
              style={sharedStyles.secondaryBtn}
              textStyle={sharedStyles.secondaryTxtStyle}
              onPress={onCancel}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: SIDE_PADDING,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: CONTENT_PADDING,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.black,
  },
  textLeft: {
    textAlign: 'left',
  },
  textRight: {
    textAlign: 'right',
  },
  description: {
    marginTop: TEXT_SPACING,
    fontSize: 14,
    color: Colors.black,
    lineHeight: 20,
  },
  buttons: {
    marginTop: BUTTONS_SPACING,
    gap: 10,
  },
  destructiveBtn: {
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
});
