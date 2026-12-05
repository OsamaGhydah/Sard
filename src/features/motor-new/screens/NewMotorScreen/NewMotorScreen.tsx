import React, { useCallback, useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import {
  CustomFlippedView,
  CustomRowView,
  CustomScrollView,
  Loader,
} from '@/shared/ui';
import { headerSize, insideMargin, mainpadding } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import QuickPricingStep from '@/features/motor-new/steps/quick-pricing/QuickPricingStep';
import StepHeader from '@/shared/ui/StepHeader/StepHeader';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import { useDispatch } from 'react-redux';
import { NewMotorQuotation } from '@/features/motor-new/types';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';
import { useFocusEffect } from '@react-navigation/native';
import VehicleDetailsStepper from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStepper';
import PhysicalAssessmentStep from '@/features/motor-new/steps/physical-assessment/PhysicalAssessmentStep';
import { JoClaim } from '@/features/motor-new/api/joClaim.api';
import { devLog } from '@/shared/utils/logger';

type Props = NativeStackScreenProps<any>;

export default function NewMotorScreen({ navigation, route }: Props) {
  const headerConfg: any = {
    hideBackButton: true,
    headerSectionsContainer: {
      backgroundColor: Colors.white,
    },
    hideScreenTitle: true,
    hideBackgroundImage: true,
    headerText: 'New Motor',
    leftComponent: (
      <View style={{ justifyContent: 'center', width: '100%', height: '100%' }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            { flexDirection: 'row', alignItems: 'center' },
            { justifyContent: 'flex-start' },
          ]}
        >
          <CustomRowView>
            <CustomFlippedView>
              <ArrowLeft
                size={heightPercentage(2.3) + widthPercentage(2.3)}
                color={Colors.primary}
              />
            </CustomFlippedView>
            <TranslatedText
              style={{
                color: Colors.primary,
                fontSize: headerSize * 1.2,
                marginHorizontal: insideMargin,
              }}
            >
              New Motor
            </TranslatedText>
          </CustomRowView>
        </TouchableOpacity>
      </View>
    ),

    rightComponent: (
      <CustomRowView
        style={{
          alignItems: 'center',
          width: '100%',
          height: '100%',
          justifyContent: 'flex-end',
        }}
      >
        <Image
          source={require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png')}
          style={{
            width: widthPercentage(25),
            height: widthPercentage(20),
            resizeMode: 'contain',
          }}
        />
      </CustomRowView>
    ),
  };

  const dispatch = useDispatch();
  const initStep = 1;
  const [activeStep, setActiveStep] = useState(initStep);
  const [isLoading, setIsLoading] = useState(false);
  const [stepDesc, setStepDesc] = useState(
    'Please select your preferred method to enter your vehicle information.',
  );
  const [additionalDetails, setAdditionalDetails] = useState<
    NewMotorQuotation | any
  >({});

  useFocusEffect(
    useCallback(() => {
      return () => {
        const forms = ['VehicleDetailsStep3', 'VehicleDetailsStep2'];
        forms.forEach(formkey => dispatch(removeForm(formkey)));
      };
    }, []),
  );

  const QuickPricingStepFunc = useCallback(async (payload: any) => {
    setIsLoading(true);
    try {
      const asString = (value: unknown) =>
        value == null ? '' : String(value).trim();

      const ownerName = asString(payload?.owneR_NAME);
      const ownerPhone = asString(payload?.owneR_PHONE_NUMBER);
      const plateNo = [payload?.platE_DIST, payload?.platE_NUM]
        .map(asString)
        .filter(Boolean)
        .join('-');
      const vin = asString(payload?.chasE_NUM ?? payload?.CHASE_NUM);
      const cardId = payload?.cartId;
      const response: any = await JoClaim(
        {
          ownerName,
          ownerPhone,
          plateNo,
          vin,
        },
        cardId,
      );

      const aiUrl =
        response?.aiUrl ??
        response?.AiUrl ??
        response?.data?.aiUrl ??
        response?.content?.aiUrl;

      if (aiUrl) {
        setAdditionalDetails((prev: any) => ({ ...prev, aiUrl }));
      }

      setActiveStep(prev => {
        if (prev < stepsData.length) return prev + 1;
        return prev;
      });
    } catch (error) {
      devLog('Error in QuickPricingStepFunc:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const renderStepCB = useCallback(() => {
    switch (activeStep) {
      case 1:
        return (
          <VehicleDetailsStepper
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            continueFunc={() => {
              setActiveStep(prev => {
                if (prev < stepsData.length) return prev + 1;
                return prev;
              });
            }}
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            ProductId={route.params!.ProductId}
            setStepDesciption={setStepDesc}
          />
        );
      case 2:
        return (
          <QuickPricingStep
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            continueFunc={QuickPricingStepFunc}
            setStepDesciption={setStepDesc}
          />
        );
      case 3:
        return (
          <PhysicalAssessmentStep
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            setStepDesciption={setStepDesc}
            ProductId={route.params!.ProductId}
          />
        );
      default:
        return null;
    }
  }, [activeStep, additionalDetails, route.params, setStepDesc]);

  const stepsData = [
    {
      title: 'Vehicle Information',
      desc: 'Please select your preferred method to enter your vehicle information.',
    },
    {
      title: 'Quick Pricing',
      desc: '',
      infoDesc:
        'This is an estimated premium based on limited details. Your final price may change after a full application.',
    },
    {
      title: 'Physical Assessment',
      desc: '',
    },
  ];

  return (
    <CustomLayout {...headerConfg}>
      <CustomScrollView key={activeStep} style={{ paddingInline: mainpadding }}>
        <StepHeader
          step={activeStep}
          title={stepsData[activeStep - 1].title}
          totalSteps={stepsData.length}
          desc={stepDesc}
        />
        {stepsData[activeStep - 1].infoDesc && (
          <InfoBanner description={stepsData[activeStep - 1].infoDesc || ''} />
        )}
        {renderStepCB()}
      </CustomScrollView>

      {isLoading && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { alignItems: 'center', justifyContent: 'center' },
          ]}
        >
          <Loader loading={isLoading} opacity={0.5} />
        </View>
      )}
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
