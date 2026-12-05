import React, { useCallback, useMemo } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomFlippedView, CustomRowView } from '@/shared/ui';
import GlobalStyles, { headerSize, insideMargin } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import NewMedicalFlow from '@/features/medical/components/NewMedicalFlow/NewMedicalFlow';
import { Routes } from '@/shared/navigation/routes';
import { useFocusEffect } from '@react-navigation/native';
import type { Dispatch } from 'redux';
import { useDispatch } from 'react-redux';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';
import store from '@/shared/store/root';
import {
  MEDICAL_SCREEN_CLEAR_FORM_KEYS,
  isMedicalAddMemberFormKey,
} from '@/features/medical/formKeys';

function clearMedicalStepperForms(dispatch: Dispatch<any>) {
  MEDICAL_SCREEN_CLEAR_FORM_KEYS.forEach(formKey =>
    dispatch(removeForm(formKey)),
  );

  const dynamicFormBuilder = store.getState()?.DynamicFormBuilder;
  if (dynamicFormBuilder) {
    Object.keys(dynamicFormBuilder).forEach(formKey => {
      if (isMedicalAddMemberFormKey(formKey)) {
        dispatch(removeForm(formKey));
      }
    });
  }
}

type NewMedicalRouteParams = {
  ProductId?: number;
};

type NewMedicalStackParamList = {
  [Routes.NewMedical]: NewMedicalRouteParams | undefined;
};

type Props = NativeStackScreenProps<
  NewMedicalStackParamList,
  typeof Routes.NewMedical
>;

const LOGO_SOURCE = require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png');

const createHeaderConfig = (goBack: () => void) => ({
  hideBackButton: true,
  headerSectionsContainer: styles.headerContainer,
  hideScreenTitle: true,
  hideBackgroundImage: true,
  headerText: 'Medical Insurance',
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

export default function NewMedicalScreen({ navigation, route }: any) {
  const dispatch = useDispatch();

  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  const headerConfig = useMemo(() => createHeaderConfig(goBack), [goBack]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        clearMedicalStepperForms(dispatch);
      };
    }, [dispatch]),
  );

  return (
    <CustomLayout {...headerConfig}>
      <NewMedicalFlow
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
