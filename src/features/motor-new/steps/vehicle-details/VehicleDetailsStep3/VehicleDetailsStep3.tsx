import React from 'react';
import {
  Linking,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CustomColumnView, CustomRowView, PrimaryButton } from '@/shared/ui';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { customerSupportNubmber } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';
import { globalPlaceholderColor, mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { StepProps } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3.types';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import PencilIcon from '@/assets/SVGs/PencilIcon';
import { useVehicleDetails3 } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/useVehicleDetailsStep3';
import EditSpecifications from '@/features/motor-new/components/EditSpecifications/EditSpecifications';

export default function VehicleDetailsStep3(props: StepProps) {
  const {
    isRTL,
    styles,
    showEditModal,
    setShowEditModal,
    showRejectedModal,
    setShowRejectedModal,
    onSubmit,
    formKey,
    formRef,
    formControls,
    onFormSubmit,
    extraFunctions,
    plate,
    registration,
    chassis,
    engine,
    owner,
    color,
    usage,
    seats,
    type,
    make,
    body,
    fuel,
    expiryDate,
    effectiveDate,
    sumInsuredText,
    onSumInsuredChange,
    onSumInsuredBlur,
    sumInsuredError,
  } = useVehicleDetails3({ props });

  const onEditSpecs = () => {
    setShowEditModal(true);
  };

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
          value={sumInsuredText}
          onChangeText={onSumInsuredChange}
          onBlur={onSumInsuredBlur}
          placeholder="The coverage amount you enter will affect your total premium.."
          placeholderTextColor={globalPlaceholderColor}
          keyboardType="decimal-pad"
          style={[
            styles.sumInsuredInput,
            sumInsuredError ? styles.sumInsuredInputError : null,
          ]}
          textAlign={isRTL ? 'right' : 'left'}
        />
        {sumInsuredError ? (
          <TranslatedText AutoDirection style={styles.sumInsuredErrorText}>
            {sumInsuredError}
          </TranslatedText>
        ) : null}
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
              {effectiveDate}
            </Text>
          </View>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Expiry Date
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {expiryDate}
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
              {plate}
            </Text>
          </View>
          <View style={styles.overviewHalf}>
            <TranslatedText AutoDirection style={styles.label}>
              Registration No.
            </TranslatedText>
            <Text style={styles.value} allowFontScaling={false}>
              {registration}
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
            {chassis}
          </Text>
        </CustomRowView>
        <View style={styles.divider} />
        <CustomRowView style={styles.idRow}>
          <TranslatedText AutoDirection style={styles.idLabel}>
            Engine Number
          </TranslatedText>
          <Text style={styles.idValue} allowFontScaling={false}>
            {engine}
          </Text>
        </CustomRowView>
      </View>

      <View style={styles.card}>
        <CustomRowView style={styles.specHeader}>
          <TranslatedText AutoDirection style={styles.specTitle}>
            Vehicle Specifications
          </TranslatedText>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={onEditSpecs}
            accessibilityRole="button"
            accessibilityLabel="Edit vehicle specifications"
          >
            <PencilIcon size={widthPercentage(4)} color={Colors.primary} />
          </TouchableOpacity>
        </CustomRowView>
        <CustomRowView style={styles.specGrid}>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Vehicle Owner
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {owner}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Color
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {color}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Usage
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {usage}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Seats
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {seats}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Type
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {type}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Make
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {make}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Body
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {body}
            </Text>
          </View>
          <View style={styles.specCell}>
            <TranslatedText AutoDirection style={styles.specLabel}>
              Fuel Type
            </TranslatedText>
            <Text style={styles.specValue} allowFontScaling={false}>
              {fuel}
            </Text>
          </View>
        </CustomRowView>
      </View>

      <EditSpecifications
        visible={showEditModal}
        formKey={formKey}
        formRef={formRef}
        formControls={formControls}
        onFormSubmit={onFormSubmit}
        extraFunctions={extraFunctions}
        onClose={() => setShowEditModal(false)}
      />

      <Modal
        visible={showRejectedModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowRejectedModal(false)}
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
              onPress={() => setShowRejectedModal(false)}
            />
          </View>
        </View>
      </Modal>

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
        onPress={onSubmit}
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
