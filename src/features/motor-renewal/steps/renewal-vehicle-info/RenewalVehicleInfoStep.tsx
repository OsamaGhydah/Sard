import React, { useEffect, useMemo } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CustomColumnView, CustomRowView, PrimaryButton } from '@/shared/ui';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { globalPlaceholderColor, mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createVehicleDetailsStep3Styles as createStyles } from '@/features/motor-new';
import { readVehicleSpecifications } from '@/features/motor-renewal/api/renewalJif.api';

/**
 * Renewal copy of the new-motor Vehicle Information screen (VehicleDetailsStep3):
 * same layout, but Sum Insured and the specifications are read-only (no Edit)
 * and View Price only moves on, since the quotation, GetPolicy and the
 * assessment already ran on Policy Details.
 */
type Props = {
  additionalDetails: Record<string, any>;
  setStepDesciption?: (text: string) => void;
  continueFunc: () => void;
  backFunc: () => void;
};

const displayValue = (v: string | number | null | undefined): string => {
  if (v === null || v === undefined) return '—';
  const s = String(v).trim();
  return s === '' || s === 'null' ? '—' : s;
};

const buildPlate = (d: Record<string, any>): string => {
  const dist = d?.platE_DIST ?? d?.PLATE_DIST;
  const num = d?.platE_NUM ?? d?.PLATE_NUM;
  if (dist != null && String(dist) !== '' && num != null && String(num) !== '') {
    return `${dist}-${num}`;
  }
  return displayValue(num ?? d?.plateNumber);
};

const formatDisplayDate = (v: unknown): string => {
  if (v == null || v === '') return '—';
  const d = new Date(String(v));
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
};

export default function RenewalVehicleInfoStep(props: Props) {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL, Colors), [isRTL]);
  const data = props.additionalDetails ?? {};

  useEffect(() => {
    props.setStepDesciption?.('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const specs = readVehicleSpecifications(data);
  const quotation =
    data?.GeneralQuotation ?? data?.quotationResponse?.GeneralQuotation;

  const specRows: Array<[string, unknown]> = [
    ['Vehicle Owner', specs.owneR_NAME],
    ['Color', specs.vehiclE_COLOR],
    ['Usage', specs.usagE_TYPE],
    ['Seats', specs.passengerS_COUNT],
    ['Type', specs.vehiclE_TYPE],
    ['Make', specs.vehiclE_CATEGORY],
    ['Body', specs.desC_VEH_CLASS],
    ['Fuel Type', specs.fueL_TYPE],
  ];

  return (
    <CustomColumnView style={styles.root}>
      <View style={styles.infoBannerWrap}>
        <InfoBanner
          description={
            'Confirm all information matches your vehicle to view insurance prices. Incorrect information may cause conflict.'
          }
        />
      </View>

      <View style={styles.coverageCard}>
        <TranslatedText AutoDirection style={styles.coverageAmountLabel}>
          Coverage Amount
        </TranslatedText>
        <TranslatedText AutoDirection style={styles.sumInsuredHeading}>
          Sum Insured
        </TranslatedText>
        <TranslatedText AutoDirection style={styles.sumInsuredFieldLabel}>
          Sum Insured
        </TranslatedText>
        <TextInput
          value={data?.SumInsured != null ? String(data.SumInsured) : ''}
          editable={false}
          placeholderTextColor={globalPlaceholderColor}
          style={styles.sumInsuredInput}
          textAlign={isRTL ? 'right' : 'left'}
        />
      </View>

      <View style={styles.card}>
        <TranslatedText AutoDirection style={styles.cardTitle}>
          Policy Duration
        </TranslatedText>
        <CustomRowView style={styles.overviewRow}>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Effective Date
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {formatDisplayDate(quotation?.EffectiveDate)}
            </Text>
          </View>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Expiry Date
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {formatDisplayDate(quotation?.ExpiryDate)}
            </Text>
          </View>
        </CustomRowView>
      </View>

      <View style={styles.card}>
        <TranslatedText AutoDirection style={styles.cardTitle}>
          Vehicle Overview
        </TranslatedText>
        <CustomRowView style={styles.overviewRow}>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Plate Number
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {buildPlate(data)}
            </Text>
          </View>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Registration No.
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {displayValue(
                data?.registratioN_NUMBER ??
                  data?.REGISTRATION_NUMBER ??
                  data?.registrationNumber,
              )}
            </Text>
          </View>
        </CustomRowView>
      </View>

      <View style={styles.card}>
        <TranslatedText AutoDirection style={styles.cardTitle}>
          Vehicle Identification
        </TranslatedText>
        <CustomRowView style={styles.idRow}>
          <TranslatedText AutoDirection style={styles.idLabel}>
            Chassis Number
          </TranslatedText>
          <Text style={styles.idValue} allowFontScaling={false}>
            {displayValue(data?.chasE_NUM ?? data?.CHASE_NUM ?? data?.chassisNumber)}
          </Text>
        </CustomRowView>
        <View style={styles.divider} />
        <CustomRowView style={styles.idRow}>
          <TranslatedText AutoDirection style={styles.idLabel}>
            Engine Number
          </TranslatedText>
          <Text style={styles.idValue} allowFontScaling={false}>
            {displayValue(
              data?.enginE_NUMBER ?? data?.ENGINE_NUMBER ?? data?.engineNumber,
            )}
          </Text>
        </CustomRowView>
      </View>

      <View style={styles.card}>
        <CustomRowView style={styles.specHeader}>
          <TranslatedText AutoDirection style={styles.specTitle}>
            Vehicle Specifications
          </TranslatedText>
        </CustomRowView>
        <CustomRowView style={styles.specGrid}>
          {specRows.map(([label, value]) => (
            <View key={label} style={styles.specCell}>
              <TranslatedText AutoDirection style={styles.specLabel}>
                {label}
              </TranslatedText>
              <Text style={styles.specValue} allowFontScaling={false}>
                {displayValue(value as any)}
              </Text>
            </View>
          ))}
        </CustomRowView>
      </View>

      <PrimaryButton
        name="View Price"
        style={{
          width: '100%',
          paddingInline: mainpadding,
          marginTop: outsideMargin,
          backgroundColor: '#1CB3F7',
          elevation: 0,
          shadowOpacity: 0,
          boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
        }}
        onPress={props.continueFunc}
      />

      <PrimaryButton
        name="Back"
        textStyle={{ color: 'black' }}
        style={{
          backgroundColor: 'white',
          width: '100%',
          paddingInline: mainpadding,
          marginTop: outsideMargin,
          borderWidth: widthPercentage(0.5),
          borderColor: '#E5E7EB',
          elevation: 0,
          shadowOpacity: 0,
        }}
        onPress={props.backFunc}
      />
    </CustomColumnView>
  );
}
