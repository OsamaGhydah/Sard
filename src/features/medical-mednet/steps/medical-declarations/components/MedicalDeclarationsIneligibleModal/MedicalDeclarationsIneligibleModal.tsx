import React, { useEffect } from 'react';
import {
  BackHandler,
  Modal,
  StyleSheet,
  View,
  Text,
  Platform,
} from 'react-native';
import { widthPercentage } from '@/shared/utils/dimensions';
import { PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { customerSupportNubmber } from '@/shared/config/env';

const SIDE_PADDING = widthPercentage(5);
const MODAL_TEAL = '#007EA7';
const MUTED_TEXT = '#757575';
const TITLE_TEXT = '#1A1A1A';
const INFO_BOX_BG = '#EAF4FF';
const DOC_CIRCLE_BG = '#E8F4FC';
const DOC_BLUE = '#1EA0DA';

type Props = {
  visible: boolean;
  isRTL: boolean;
  onGoHome: () => void;
};

function DocumentIllustration() {
  return (
    <View style={docStyles.wrap}>
      <View style={docStyles.circle}>
        <View style={docStyles.sheet}>
          <View style={docStyles.sheetBar} />
          <View style={[docStyles.sheetBar, docStyles.sheetBarMid]} />
          <View style={[docStyles.sheetBar, docStyles.sheetBarShort]} />
        </View>
      </View>
    </View>
  );
}

export default function MedicalDeclarationsIneligibleModal({
  visible,
  isRTL,
  onGoHome,
}: Props) {
  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        /* non-dismissible */
      }}
    >
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.card} accessibilityViewIsModal>
          <TranslatedText
            style={[styles.title, isRTL ? styles.textRight : styles.textLeft]}
          >
            Thank you
          </TranslatedText>

          <TranslatedText
            style={[
              styles.subtitle,
              isRTL ? styles.textRight : styles.textLeft,
            ]}
          >
            Based on your answers, you are not eligible to continue this medical
            policy online. If you believe this is a mistake, please contact us.
          </TranslatedText>

          <DocumentIllustration />

          <View
            style={[
              styles.infoBox,
              isRTL ? styles.infoBoxRTL : styles.infoBoxLTR,
            ]}
          >
            <TranslatedText
              style={[
                styles.infoLead,
                isRTL ? styles.textRight : styles.textLeft,
              ]}
            >
              Our team is ready to help you with any questions.
            </TranslatedText>
            <View
              style={[
                styles.contactRow,
                isRTL && styles.contactRowRTL,
              ]}
            >
              <View style={styles.iconDot} />
              <Text
                style={[styles.contactText, isRTL && styles.textRight]}
                selectable
              >
                {customerSupportNubmber}
              </Text>
            </View>
          </View>

          <PrimaryButton
            name="Back to Home"
            onPress={onGoHome}
            style={styles.primaryBtn}
            textStyle={styles.primaryBtnText}
          />
        </View>
      </View>
    </Modal>
  );
}

const docStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginVertical: widthPercentage(4),
  },
  circle: {
    width: widthPercentage(28),
    height: widthPercentage(28),
    borderRadius: widthPercentage(14),
    backgroundColor: DOC_CIRCLE_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    width: widthPercentage(12),
    height: widthPercentage(14),
    borderRadius: 6,
    backgroundColor: DOC_BLUE,
    paddingVertical: widthPercentage(2.2),
    paddingHorizontal: widthPercentage(1.6),
    justifyContent: 'space-between',
  },
  sheetBar: {
    height: 3,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
    width: '100%',
  },
  sheetBarMid: {
    opacity: 0.95,
    width: '88%',
    alignSelf: 'center',
  },
  sheetBarShort: {
    width: '65%',
    alignSelf: 'center',
  },
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: SIDE_PADDING,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: widthPercentage(5),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: TITLE_TEXT,
  },
  subtitle: {
    marginTop: widthPercentage(2),
    fontSize: 14,
    lineHeight: 21,
    color: MUTED_TEXT,
  },
  textLeft: {
    textAlign: 'left',
  },
  textRight: {
    textAlign: 'right',
  },
  infoBox: {
    marginTop: widthPercentage(3),
    marginBottom: widthPercentage(4),
    backgroundColor: INFO_BOX_BG,
    borderRadius: 12,
    padding: widthPercentage(4),
  },
  infoBoxLTR: {
    alignItems: 'stretch',
  },
  infoBoxRTL: {
    alignItems: 'stretch',
  },
  infoLead: {
    fontSize: 13,
    color: TITLE_TEXT,
    lineHeight: 19,
    marginBottom: widthPercentage(2.5),
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  contactRowRTL: {
    flexDirection: 'row-reverse',
  },
  iconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: DOC_BLUE,
  },
  contactText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: DOC_BLUE,
  },
  primaryBtn: {
    backgroundColor: MODAL_TEAL,
    borderRadius: 10,
    minHeight: 48,
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
