import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import {
  createStyles,
  type MedicalDeclarationsStyles,
} from '@/features/medical-mednet/steps/medical-declarations/MedicalDeclarationsStep.styles';
import { useMedicalDeclarationsStep } from '@/features/medical-mednet/steps/medical-declarations/useMedicalDeclarationsStep';
import {
  MedicalDeclarationsStepProps,
  MemberQuestionnaireRow,
  MemberQuestionTypeEnum,
} from '@/features/medical-mednet/steps/medical-declarations/MedicalDeclarationsStep.types';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';
import MedicalDeclarationsIneligibleModal from '@/features/medical-mednet/steps/medical-declarations/components/MedicalDeclarationsIneligibleModal/MedicalDeclarationsIneligibleModal';

function questionLabel(q: MemberQuestionnaireRow, isRTL: boolean): string {
  if (isRTL) return (q.NAME2 || q.NAME || '').trim();
  return (q.NAME || q.NAME2 || '').trim();
}

export default function MedicalDeclarationsStep(
  props: MedicalDeclarationsStepProps,
) {
  const {
    questions,
    answers,
    setOptionAnswer,
    setTextAnswer,
    handleContinue,
    unansweredIds,
    showValidation,
    lockedFromApi,
    isLoadAPIFailed,
    policyId,
    memberId,
    ineligibleModalVisible,
  } = useMedicalDeclarationsStep({ props });
  const styles = createStyles(Colors) as MedicalDeclarationsStyles;


  const isRTL = useRTLDirection();
  const navigation = useNavigation() as { goBack: () => void };

  const handleIneligibleGoHome = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const missingContext = policyId == null || memberId == null;

  return (
    <View style={[styles.root, sharedStyles.mainBottomPadding]}>
      <MedicalDeclarationsIneligibleModal
        visible={ineligibleModalVisible}
        isRTL={isRTL}
        onGoHome={handleIneligibleGoHome}
      />
      {missingContext ? (
        <TranslatedText
          style={[styles.contextHint, isRTL && styles.contextHintRTL]}
        >
          Complete the previous steps to load the health questionnaire for your
          policy member.
        </TranslatedText>
      ) : null}

      {!questions.length || isLoadAPIFailed ? (
        <TranslatedText
          style={[styles.contextHint, isRTL && styles.contextHintRTL]}
        >
          We cant load member questionnaire please try again
        </TranslatedText>
      ) : null} 

      {questions.map((q, index) => {
        const id = String(q.ID);
        const label = questionLabel(q, isRTL) || '—';
        const qType = Number(q.QST_TYPE);
        const selected = answers[id];
        const showRequiredError = showValidation && unansweredIds.has(id);

        return (
          <View key={id} style={styles.questionCard}>
            <View style={[styles.questionRow, isRTL && styles.questionRowRTL]}>
              <View
                style={[
                  styles.questionNumber,
                  isRTL && styles.questionNumberRTL,
                ]}
              >
                <Text style={styles.questionNumberText}>{index + 1}</Text>
              </View>
              <Text
                style={[styles.questionText, isRTL && styles.questionTextRTL]}
              >
                {label}
              </Text>
            </View>

            {qType === MemberQuestionTypeEnum.options ? (
              <View style={[styles.yesNoRow, isRTL && styles.yesNoRowRTL]}>
                <TouchableOpacity
                  style={[
                    styles.yesNoButton,
                    selected === 1 && styles.yesNoButtonSelected,
                  ]}
                  onPress={() => setOptionAnswer(q.ID, 1)}
                  activeOpacity={0.85}
                  disabled={lockedFromApi}
                >
                  <TranslatedText
                    style={[
                      styles.yesNoButtonText,
                      selected === 1 && styles.yesNoButtonTextSelected,
                    ]}
                  >
                    Yes
                  </TranslatedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.yesNoButton,
                    selected === 2 && styles.yesNoButtonSelected,
                  ]}
                  onPress={() => setOptionAnswer(q.ID, 2)}
                  activeOpacity={0.85}
                  disabled={lockedFromApi}
                >
                  <TranslatedText
                    style={[
                      styles.yesNoButtonText,
                      selected === 2 && styles.yesNoButtonTextSelected,
                    ]}
                  >
                    No
                  </TranslatedText>
                </TouchableOpacity>
              </View>
            ) : null}

            {qType === MemberQuestionTypeEnum.text ? (
              <View style={styles.textBlock}>
                <TextInput
                  style={[
                    styles.textAnswerInput,
                    isRTL && styles.textAnswerInputRTL,
                  ]}
                  value={typeof selected === 'string' ? selected : ''}
                  onChangeText={t => setTextAnswer(q.ID, t)}
                  placeholder={translateKey('Enter Details')}
                  placeholderTextColor="#9CA3AF"
                  multiline
                  editable={!lockedFromApi}
                />
              </View>
            ) : null}

            {showRequiredError ? (
              <TranslatedText
                style={[
                  styles.validationError,
                  isRTL && styles.validationErrorRTL,
                ]}
              >
                This field is required
              </TranslatedText>
            ) : null}
          </View>
        );
      })}

      <View style={styles.footer}>
        <PrimaryButton
          name="Continue"
          disabled={missingContext || isLoadAPIFailed}
          style={[
            sharedStyles.primaryNextBtn,
            (missingContext || isLoadAPIFailed) &&
            styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
        />
        <PrimaryButton
          name="Back"
          textStyle={sharedStyles.secondaryTxtStyle}
          style={sharedStyles.secondaryBtn}
          onPress={props.backFunc}
        />
      </View>
    </View>
  );
}
