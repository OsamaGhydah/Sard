import React, { useCallback, useMemo } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomFlippedView, CustomRowView } from '@/shared/ui';
import GlobalStyles, { headerSize, insideMargin } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import MotorRenewalV2Flow from '@/features/motor-renewal/components/MotorRenewalV2Flow/MotorRenewalV2Flow';
import { TEST_POLICY_ID } from '@/features/motor-renewal/constants';
import { useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';

const LOGO_SOURCE = require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png');

const createHeaderConfig = (goBack: () => void) => ({
  hideBackButton: true,
  headerSectionsContainer: styles.headerContainer,
  hideScreenTitle: true,
  hideBackgroundImage: true,
  headerText: 'Policy Renewal',
  leftComponent: (
    <View style={styles.headerSideContainer}>
      <TouchableOpacity
        onPress={goBack}
        style={[GlobalStyles.flexRowCenter, styles.backButton]}
      >
        <CustomRowView>
          <CustomFlippedView>
            <ArrowLeft
              size={heightPercentage(2.3) + widthPercentage(2.3)}
              color={Colors.primary}
            />
          </CustomFlippedView>
          <TranslatedText style={styles.backText}>Back</TranslatedText>
        </CustomRowView>
      </TouchableOpacity>
    </View>
  ),
  rightComponent: (
    <CustomRowView style={styles.logoContainer}>
      <Image source={LOGO_SOURCE} style={styles.logo} />
    </CustomRowView>
  ),
});

type MotorRenewalV2RouteParams = {
  PolicyID?: number | string;
};

type Props = {
  navigation: any;
  route: { params?: MotorRenewalV2RouteParams };
};

export default function MotorRenewalV2Screen({ navigation, route }: Props) {
  // TEST_POLICY_ID is a temporary fallback used only while the screen is opened
  // without a route param.
  const policyId = route.params?.PolicyID ?? TEST_POLICY_ID;

  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const headerConfig = useMemo(() => createHeaderConfig(goBack), [goBack]);

  const dispatch = useDispatch();
  useFocusEffect(
    useCallback(() => {
      return () => {
        const forms = ['VehicleDetailsStep3', 'IDCardDetailsStep2', 'UploadDocument'];
        forms.forEach(formkey => dispatch(removeForm(formkey)));
      };
    }, [dispatch]),
  );

  return (
    <CustomLayout {...headerConfig}>
      <MotorRenewalV2Flow policyId={policyId} onBackToHome={goBack} />
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: Colors.white,
  },
  headerSideContainer: {
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  backButton: {
    justifyContent: 'flex-start',
  },
  backText: {
    color: Colors.primary,
    fontSize: headerSize * 1.2,
    marginHorizontal: insideMargin,
  },
  logoContainer: {
    alignItems: 'center',
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  logo: {
    width: widthPercentage(25),
    height: widthPercentage(20),
    resizeMode: 'contain',
  },
});
