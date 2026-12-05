import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { headerSize, textSize } from '@/shared/theme/globalStyles';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, PrimaryButton } from '@/shared/ui';

type ExistUserModalProps = {
  visible: boolean;
  title?: string;
  message?: string;
  onGoToLogin: () => void; // parent navigates to login
  onClose?: () => void; // optional: just dismiss modal
};

const ExistUserModal: React.FC<ExistUserModalProps> = ({
  visible,
  title = 'User already exists',
  message = 'An account with these details already exists. Please sign in.',
  onGoToLogin,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          /* eat clicks */
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.centerWrap}
      >
        <View style={styles.card}>
          <TranslatedText style={styles.title}>{title}</TranslatedText>

          <View style={styles.body}>
            <Text>{message}</Text>
          </View>

          <CustomRowView style={styles.footer}>
            {!!onClose && (
              <PrimaryButton
                onPress={onClose}
                name="Close"
                style={[styles.btn, styles.btnSecondary]}
                textStyle={styles.btnTextSecondary}
              />
            )}
            <PrimaryButton
              onPress={onGoToLogin}
              name="Go to Login"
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
  body: { minHeight: hp(14), justifyContent: 'center' },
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
});

export default ExistUserModal;
