import React, { useMemo } from 'react';
import { Linking, Modal, Platform, Text, View } from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import { customerSupportNubmber } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createVehicleDetailsStep3Styles as createStyles } from '@/features/motor-new';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/** Shown when the vehicle assessment (data source 80) answers "Rejected". */
export default function AssessmentRejectedModal({ visible, onClose }: Props) {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL, Colors), [isRTL]);

  const onCallCustomerService = async () => {
    try {
      await Linking.openURL(
        Platform.OS === 'ios'
          ? `telprompt:${customerSupportNubmber}`
          : `tel:${customerSupportNubmber}`,
      );
    } catch (err) {
      devLog(err, 'Call customer service error');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.rejectedOverlay}>
        <View style={styles.rejectedCard}>
          <View style={styles.rejectedIconWrap}>
            <Text style={styles.rejectedIconText} allowFontScaling={false}>
              !
            </Text>
          </View>
          <TranslatedText style={styles.rejectedTitle}>
            Unable to Continue
          </TranslatedText>
          <TranslatedText style={styles.rejectedMessage}>
            To proceed with your insurance process, kindly contact Chaabi Assurance customer service.
          </TranslatedText>
          <PrimaryButton
            name="Call Customer Service"
            style={styles.rejectedButton}
            onPress={onCallCustomerService}
          />
          <PrimaryButton
            name="Close"
            textStyle={{ color: 'black' }}
            style={styles.rejectedSecondaryButton}
            onPress={onClose}
          />
        </View>
      </View>
    </Modal>
  );
}
