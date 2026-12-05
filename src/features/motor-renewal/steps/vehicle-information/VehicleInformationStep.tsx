import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { MotorRenewalStepProps } from '@/features/motor-common';
import { useVehicleInformationStep } from '@/features/motor-renewal/steps/vehicle-information/useVehicleInformationStep';
import {
  createStyles,
  type VehicleInformationStyles,
} from '@/features/motor-renewal/steps/vehicle-information/VehicleInformationStep.styles';

type Props = MotorRenewalStepProps & {
  onBackToHome: () => void;
};

type FieldProps = {
  label: string;
  value: string;
  styles: VehicleInformationStyles;
};

const TileField = ({
  label,
  value,
  styles,
  fullWidth,
}: FieldProps & { fullWidth?: boolean }) => (
  <View style={[styles.gridCell, fullWidth ? styles.gridCellFull : null]}>
    <View style={styles.tile}>
      <TranslatedText style={styles.label}>{label}</TranslatedText>
      <Text style={styles.value}>{value}</Text>
    </View>
  </View>
);

const PlainField = ({ label, value, styles }: FieldProps) => (
  <View style={styles.gridCell}>
    <TranslatedText style={styles.label}>{label}</TranslatedText>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const InlineField = ({
  label,
  value,
  styles,
  isLast,
}: FieldProps & { isLast?: boolean }) => (
  <CustomRowView
    style={[styles.inlineRow, isLast ? styles.inlineRowLast : null]}
  >
    <TranslatedText style={styles.label}>{label}</TranslatedText>
    <Text style={styles.inlineValue}>{value}</Text>
  </CustomRowView>
);

export default function VehicleInformationStep(props: Props) {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL), [isRTL]);
  const { fields, isPolicyLoading, isPricing, onViewPrice } =
    useVehicleInformationStep(props);

  const isBusy = isPolicyLoading || isPricing;

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>
          Policy Overview
        </TranslatedText>
        <View style={styles.grid}>
          <TileField
            label="Document No"
            value={fields.documentNo}
            styles={styles}
          />
          <TileField
            label="Document ID"
            value={fields.documentId}
            styles={styles}
          />
          <TileField
            label="Voucher No"
            value={fields.voucherNo}
            styles={styles}
            fullWidth
          />
          <TileField
            label="Segment Code"
            value={fields.segmentCode}
            styles={styles}
            fullWidth
          />
        </View>
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>Vehicle</TranslatedText>
        <View style={styles.grid}>
          <TileField
            label="Plate Number"
            value={fields.plateNumber}
            styles={styles}
            fullWidth
          />
        </View>
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>
          Policy Duration
        </TranslatedText>
        <InlineField
          label="Issue Date"
          value={fields.issueDate}
          styles={styles}
        />
        <InlineField
          label="Effective Date"
          value={fields.effectiveDate}
          styles={styles}
        />
        <InlineField
          label="Expiry Date"
          value={fields.expiryDate}
          styles={styles}
          isLast
        />
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>
          Current Premium
        </TranslatedText>
        <View style={styles.grid}>
          <PlainField
            label="Net Premium"
            value={fields.netPremium}
            styles={styles}
          />
          <PlainField
            label="Gross Premium"
            value={fields.grossPremium}
            styles={styles}
          />
          <PlainField
            label="Total Fees"
            value={fields.totalFees}
            styles={styles}
          />
          <PlainField
            label="Currency"
            value={fields.currencyCode}
            styles={styles}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          name="View Price"
          style={styles.primaryBtn}
          disabled={isBusy}
          loading={isPricing}
          onPress={onViewPrice}
        />
        <PrimaryButton
          name="Back"
          style={styles.secondaryBtn}
          textStyle={styles.secondaryBtnText}
          onPress={props.onBackToHome}
        />
      </View>
    </View>
  );
}
