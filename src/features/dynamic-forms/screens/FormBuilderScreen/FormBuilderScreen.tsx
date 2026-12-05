import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import GlobalStyles, {
  headerSize,
  insideMargin,
  mainpadding,
} from '@/shared/theme/globalStyles';
import {
  CustomFlippedView,
  CustomRowView,
  CustomScrollView,
  Loader,
} from '@/shared/ui';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { getUserPropertiesId } from '@/shared/api/apiInvokerController';
import { getUserOptionValue } from '@/shared/utils/helpers';
import {
  removeUserPropertiesId,
  SetUserPropertiesId,
} from '@/shared/store/actions/UserAccountActions';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';
import { FormSkeleton } from '@/shared/forms/FormBuilder/FormSkeleton';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import CustomDynamicStepper from '@/features/dynamic-forms/components/CustomDynamicStepper/CustomDynamicStepper';
import { Colors } from '@/shared/theme/colors';
import { getDeviceId } from 'rn-amazon-payment-services';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

const FormBuilderScreen = ({ route, navigation }: any) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const dispatch = useDispatch();

  const userOptions = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userOptions,
  );

  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const integrationGlobalLoader = useSelector(
    (state: SystemReducerStatesType) => state.Integration.globalLoader,
  );

  const customerId = getUserOptionValue(userOptions, 'CustomerId');
  const leadId = getUserOptionValue(userOptions, 'leadId');

  useEffect(() => {
    async function getUserId() {
      setIsLoading(true);
      let res;
      const deviceId = await getDeviceId();
      if (route?.params?.retrievedQuotes) {
        res = route?.params?.retrievedQuotes?.UserId;
      } else {
        await getUserPropertiesId({
          ProductId: route?.params?.ProductId,
          customerId: customerId ? customerId : 0,
          leadId: leadId ? leadId : 0,
          policyId: 0,
          culture: 'en-us',
          isMobile: 1,
          registrationType: customerId ? 1 : 0,
          deviceId: deviceId,
          nationalId: userInfo?.username,
        })?.then((respons: any) => {
          res = respons?.data;
        });
      }
      await dispatch(SetUserPropertiesId(res));
      setIsLoading(false);
    }
    getUserId();

    return () => {
      // dispatch(removeSteps(route?.params?.ProductI.toString()))
      dispatch(removeForm(route?.params?.ProductId?.toString()));
      dispatch(removeUserPropertiesId());
      // dispatch(removeCurrentSteps(route?.params?.ProductId.toString()))
    };
  }, []);
  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId,
  );

  const Steps: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicStepper[route?.params?.ProductId?.toString()]?.arrayOfSteps,
  );

  let formControls: ControlsFields[] = [
    {
      controlName: 'ID',
      type: 'OCR',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Profile ID is Required'] }],
      placeHolder: 'ID',
      label: 'ID',
      pattern: '\\b\\d{10}\\b',
    },
    {
      controlName: 'username',
      type: 'OCR',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Profile ID is Required'] }],
      placeHolder: 'ID',
      label: 'name',
      pattern: '\\b\\d{10}\\b',
    },
  ];

  const headerConfg3: any = {
    showHeaderAfterScroll: false,
    hideBackgroundImage: true,
    headerText: route.params.headerText,
    screenContentStyle: styles.container,
    hideBackButton: true,
    headerSectionsContainer: {
      backgroundColor: Colors.white,
      borderBottomWidth: widthPercentage(0.5),
      borderColor: Colors.primary,
    },
    hideScreenTitle: true,
    leftComponent: (
      <View style={{ justifyContent: 'center', width: '100%', height: '100%' }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[GlobalStyles.flexRowCenter, { justifyContent: 'flex-start' }]}
        >
          <CustomRowView>
            <CustomFlippedView>
              <ArrowLeft
                size={heightPercentage(2.3) + widthPercentage(2.3)}
                color={Colors.primary}
              />
            </CustomFlippedView>
            <TranslatedText
              numberOfLines={0.5}
              style={{
                color: Colors.primary,
                fontSize: headerSize * 1.2,
                marginHorizontal: insideMargin,
              }}
            >
              {route.params.headerText?.length > 17
                ? route.params.headerText.slice(0, 17) + '...'
                : route.params.headerText}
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
          // flex: 1,
        }}
      >
        <Image
          source={require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png')}
          style={{
            width: widthPercentage(25),
            height: widthPercentage(20),
            resizeMode: 'contain',
            // marginEnd: insideMargin,
          }}
        />
      </CustomRowView>
    ),
  };

  return (
    <CustomLayout {...headerConfg3}>
      <CustomScrollView style={{}}>
        {UserPropertiesId && Steps && (
          <CustomDynamicStepper
            retrievedQuotes={route.params.retrievedQuotes}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            stepperKey={route?.params?.ProductId?.toString()}
          />
        )}

        {/* 
        <FormBuilder
          controlsFields={formControls}
          onSubmitPrimaryButton={onSubmit}
          submitBtnLabelPrimaryButton={'Sign In'}
          showSecondaryButton={false}
          formKey={'Login Form'}
        /> */}
      </CustomScrollView>

      {UserPropertiesId && Steps ? (
        <Loader
          color={Colors.primary}
          loading={isLoading || integrationGlobalLoader}
          opacity={0.5}
        />
      ) : (
        <FormSkeleton />
      )}
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  pageTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: heightPercentage(2),
    padding: mainpadding,
  },
  container: {
    flex: 1,
  },
});

export default FormBuilderScreen;
