import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { headerSize, textSize } from '@/shared/theme/globalStyles';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, PrimaryButton, CustomText } from '@/shared/ui';

type RetrievedModalProps = {
  visible: boolean;
  title?: string;
  nid?: string; // only show NID
  onProceed: () => void; // open OTP modal
  onCancel: () => void; // clear username & close
};

const RetrievedModal: React.FC<RetrievedModalProps> = ({
  visible,
  title = 'We found your info',
  nid,
  onProceed,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.backdrop} onPress={() => { }} />

      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.centerWrap}
      >
        <View style={styles.card}>
          <TranslatedText style={styles.title}>{title}</TranslatedText>

          <View style={styles.body}>
            <CustomRowView style={{ marginBottom: hp(1) }}>
              <CustomText style={styles.rowLabel}>NID:</CustomText>
              <CustomText style={styles.rowValue}>{nid || '-'}</CustomText>
            </CustomRowView>

            <CustomRowView>
              <CustomText style={styles.note}>
                Complete the verification to confirm it’s you
              </CustomText>
            </CustomRowView>
          </View>

          <CustomRowView style={styles.footer}>
            <PrimaryButton
              onPress={onCancel}
              name="Cancel"
              style={[styles.btn, styles.btnSecondary]}
              textStyle={styles.btnTextSecondary}
            />
            <PrimaryButton
              onPress={onProceed}
              name="Continue"
              style={styles.btn}
              textStyle={styles.btnText}
            />
          </CustomRowView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
  },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: hp(2),
    paddingHorizontal: wp(4),
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: headerSize,
    lineHeight: Math.round(headerSize * 1.2),
    fontWeight: '700',
    color: Colors.black,
    marginBottom: hp(1.5),
    letterSpacing: 0.2,
  },
  body: { minHeight: hp(16), justifyContent: 'center' },
  note: { marginTop: hp(1), opacity: 0.7 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: wp(2),
    marginTop: hp(2),
    paddingTop: hp(1.2),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  btn: { height: hp(5.2), paddingHorizontal: wp(4), borderRadius: 10 },
  btnText: { fontSize: textSize * 0.9, color: Colors.white },
  btnSecondary: { backgroundColor: '#E9ECEF' },
  btnTextSecondary: { fontSize: textSize * 0.9, color: Colors.black },
  rowLabel: { fontWeight: '600', marginRight: wp(1) },
  rowValue: { flexShrink: 1 },
});

export default RetrievedModal;
