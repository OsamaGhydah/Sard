import React, { useEffect, useMemo } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CustomColumnView, CustomRowView, PrimaryButton } from '@/shared/ui';
import { globalPlaceholderColor } from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/motor-new/steps/quick-pricing/QuickPricingStep.styles';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import MotorCoverageIncludesList from '@/features/motor-new/components/MotorCoverageIncludesList/MotorCoverageIncludesList';
import { BaseStepProps } from '@/features/motor-new/types';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { devLog } from '@/shared/utils/logger';

interface StepProps extends BaseStepProps {
  backFunc: () => void;
  continueFunc: (payload: any) => void;
  setStepDesciption?: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  allowEditCovers?: boolean;
}

export default function QuickPricingStep(props: StepProps) {
  const layoutDirection = useRTLDirection();

  useEffect(() => {
    props.setStepDesciption?.('');
  }, []);

  const styles = useMemo(
    () => createStyles(Colors, layoutDirection),
    [Colors, layoutDirection],
  );

  /** Read-only: the value entered on the vehicle details step. */
  const sumInsuredText =
    props.additionalDetails?.SumInsured != null
      ? String(props.additionalDetails.SumInsured)
      : '';

  devLog(props.additionalDetails, 'Additional Details ..');


  return (
    <CustomColumnView style={styles.rootColumn}>
      <View style={styles.coverageAmountCard}>
        <TranslatedText style={styles.coverageAmountLabel}>
          Coverage Amount
        </TranslatedText>
        <TranslatedText style={styles.sumInsuredHeading}>
          Sum Insured
        </TranslatedText>
        <TextInput
          value={sumInsuredText}
          placeholder="The coverage amount you enter will affect your total premium.."
          placeholderTextColor={globalPlaceholderColor}
          style={styles.sumInsuredInput}
          textAlign={layoutDirection ? 'right' : 'left'}
          editable={false}
        />

        <View style={styles.premiumBlock}>
          <CustomRowView style={styles.shieldContainer}>
            <ShieldIcon size={widthPercentage(5)} color="#1CB3F7" />
            <TranslatedText style={styles.coverageTitle}>
              Comprehensive Coverage
            </TranslatedText>
          </CustomRowView>
          <Text style={styles.pricingText}>
            JOD{' '}
            {props.additionalDetails?.GeneralQuotation?.NetPremium ?? '0.00'}
          </Text>
          <TranslatedText style={styles.typeText}>Premium</TranslatedText>
        </View>
      </View>

      <MotorCoverageIncludesList
        policyId={
          props.additionalDetails?.GeneralQuotation?.DocumentID ??
          props.additionalDetails?.documentId
        }
        setIsLoading={props.setIsLoading}
        additionalDetails={props.additionalDetails}
        allowEditCovers={props.allowEditCovers}
        onQuotationChanged={(quotation: any) =>
          props.setAdditionalDetails((prev: any) => ({ ...prev, ...quotation }))
        }
      />

      <View style={styles.footer}>
        <PrimaryButton
          name={'Continue'}
          style={styles.continueButton}
          onPress={() => props.continueFunc(props.additionalDetails)}
        />
        <PrimaryButton
          name="Back"
          textStyle={{ color: 'black' }}
          style={styles.backButton}
          onPress={() => {
            props.backFunc();
          }}
        />
      </View>
    </CustomColumnView>
  );
}
