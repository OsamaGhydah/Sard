import React, { useMemo } from 'react';
import {
  Modal,
  View,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { textSize } from '@/shared/theme/globalStyles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView } from '@/shared/ui';
import XIcon from '@/assets/SVGs/XIcon';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles } from '@/features/motor-new/components/EditSpecifications/EditSpecifications.styles';

/** DynamicFormBuilder uses ~90% screen width for fields; in a modal that clips labels. Stretch to card width. */
const modalFormStyles = {
  formContainer: {
    width: '100%' as const,
    alignItems: 'stretch' as const,
    justifyContent: 'flex-start' as const,
    flex: 0 as const,
  },
  mainContainer: {
    width: '100%' as const,
    alignItems: 'stretch' as const,
    justifyContent: 'flex-start' as const,
  },
  fieldMainContainer: {
    width: '100%' as const,
    maxWidth: '100%' as const,
    alignSelf: 'stretch' as const,
  },
  allInputContainer: {
    width: '100%' as const,
    alignItems: 'stretch' as const,
    flex: 0 as const,
    flexGrow: 0 as const,
  },
};

export type EditSpecificationsProps = {
  visible: boolean;
  title?: string;
  formKey: string;
  formRef: any;
  formControls: any[];
  onFormSubmit: (value: any, isValid: boolean) => void;
  extraFunctions: any;
  onClose?: () => void;
};

const EditSpecifications: React.FC<EditSpecificationsProps> = ({
  visible,
  title = 'Edit Specifications',
  formKey,
  formRef,
  formControls,
  onFormSubmit,
  extraFunctions,
  onClose,
}) => {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL), [isRTL]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={() => {
        onClose?.();
      }}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          onClose?.();
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.centerWrap}
      >
        <View style={styles.card}>
          <CustomRowView style={styles.headerRow}>
            <TranslatedText AutoDirection style={styles.title} numberOfLines={2}>
              {title}
            </TranslatedText>
            <TouchableOpacity
              style={styles.closeHit}
              onPress={() => {
                onClose?.();
              }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <XIcon size={textSize * 1.5} color={Colors.primary} />
            </TouchableOpacity>
          </CustomRowView>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
            nestedScrollEnabled
            bounces={false}
          >
            <DynamicFormBuilder
              formikRef={formRef}
              controlsFields={formControls}
              onSubmitPrimaryButton={onFormSubmit}
              submitBtnLabelPrimaryButton={'submit'}
              formKey={formKey}
              extraFunctions={extraFunctions}
              mainContainer={modalFormStyles.fieldMainContainer}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EditSpecifications;
