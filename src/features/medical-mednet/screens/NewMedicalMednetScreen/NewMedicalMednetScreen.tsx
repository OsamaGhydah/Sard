import React, { useCallback, useMemo } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomFlippedView, CustomRowView } from '@/shared/ui';
import GlobalStyles, { headerSize, insideMargin } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import MednetMedicalFlow from '@/features/medical-mednet/components/MednetMedicalFlow/MednetMedicalFlow';
import { useFocusEffect } from '@react-navigation/native';
import type { Dispatch } from 'redux';
import { useDispatch } from 'react-redux';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';
import store from '@/shared/store/root';
import {
  MEDNET_MEDICAL_SCREEN_CLEAR_FORM_KEYS,
  isMednetMedicalAddMemberFormKey,
} from '@/features/medical-mednet/formKeys';

function clearMednetMedicalStepperForms(dispatch: Dispatch<any>) {
  MEDNET_MEDICAL_SCREEN_CLEAR_FORM_KEYS.forEach(formKey =>
    dispatch(removeForm(formKey)),
  );

  const dynamicFormBuilder = store.getState()?.DynamicFormBuilder;
  if (dynamicFormBuilder) {
    Object.keys(dynamicFormBuilder).forEach(formKey => {
      if (isMednetMedicalAddMemberFormKey(formKey)) {
        dispatch(removeForm(formKey));
      }
    });
  }
}

const LOGO_SOURCE = require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png');

const createHeaderConfig = (goBack: () => void) => ({
  hideBackButton: true,
  headerSectionsContainer: styles.headerContainer,
  hideScreenTitle: true,
  hideBackgroundImage: true,
  headerText: 'Medical Mednet',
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

export default function NewMedicalMednetScreen({ navigation, route }: any) {
  const dispatch = useDispatch();

  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  const headerConfig = useMemo(() => createHeaderConfig(goBack), [goBack]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        clearMednetMedicalStepperForms(dispatch);
      };
    }, [dispatch]),
  );

  return (
    <CustomLayout {...headerConfig}>
      <MednetMedicalFlow
        productId={route.params?.ProductId}
        onBackToHome={goBack}
      />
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
