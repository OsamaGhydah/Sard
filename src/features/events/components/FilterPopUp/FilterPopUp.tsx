import { View } from 'react-native';
import { heightPercentage as hp, widthPercentage } from '@/shared/utils/dimensions';
import React, {useEffect, useMemo, useState} from 'react';
import {useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {PopUp} from '@/shared/ui';
import {Colors} from '@/shared/theme/colors';
import styles from '@/features/events/components/FilterPopUp/FilterPopUp.styles';
import SearchForm, {
  ControlsFields as ControlsFieldsType,
} from '@/shared/forms/SearchForm/SearchForm';
import {
  getCountries,
  getEventOccurrenceAttendeesCompanies,
} from '@/shared/api/apiInvokerController';
import {ScrollView} from 'react-native-gesture-handler';
import { devLog } from '@/shared/utils/logger';

export type PropsType = {
  setShowSaerchPopUp?: any;
  showSaerchPopUp?: boolean;
  setCountry?: any;
  setCompanie?: any;
  setCompanyName?: any;
  country?: any;
  companie?: any;
  companyName: string;
};

export default function FilterPopUp(props: PropsType) {
  const isloading: boolean = useSelector(
    (state: SystemReducerStatesType) => state.CategoryItems.isloading,
  );

  async function getAll() {
    CountriesAndStates();
    const resal: any = await getEventOccurrenceAttendeesCompanies(1);

    let res = resal.map((e: any, index: number) => {
      return {...e, id: index};
    });

    devLog(res, 'resal $$$$$$$$$$$$$');
    setAllCompanies(res);
  }

  useMemo(() => {
    getAll();
  }, []);

  async function CountriesAndStates() {
    let Countrys: any = await getCountries();
    setAllCountrys(Countrys);
  }

  const [allCountrys, setAllCountrys] = useState([]);
  const [allCompanies, setAllCompanies] = useState([]);

  const [defaultCountrys, setDefaultCountrys] = useState(props.country);
  const [defaultCompanies, setDefaultCompanies] = useState<any>(props.companie);

  const [companyName, setCompanyName] = useState(props.companyName);

  devLog(props.country, 'AAAAAAAA');
  devLog(props.companie, 'BBBBBBBBBB');
  devLog(allCompanies, 'Allllllllll');

  useEffect(() => {
    setDefaultCountrys(props.country);
    setDefaultCompanies(props.companie);
    setCompanyName(props.companyName);
  }, [props.showSaerchPopUp]);

  function doneFunction(params: any, isValed: boolean) {
    // if (isValed) {

    props.setCountry(params.country);
    props.setCompanie(params.Companie);
    props.setCompanyName(companyName);
    setDefaultCountrys(params.country);
    setDefaultCompanies(params.Companie);
    props.setShowSaerchPopUp(false);
    // }
  }

  function clearFunction() {
    props.setCountry(null);
    props.setCompanie(null);
    props.setCompanyName('');
    setDefaultCountrys(null);
    setDefaultCompanies(null);
    setCompanyName('');
    props.setShowSaerchPopUp(false);
  }

  function countryFunction(params: any) {
    if (!params.id) {
      setDefaultCountrys(null);
      return;
    }
    setDefaultCountrys(params.id);
  }

  function companieFunction(params: any) {
    devLog(params);

    if (!params.id) {
      setDefaultCompanies(null);
      setCompanyName('');
      return;
    }
    setCompanyName(params.companyName);
    setDefaultCompanies(params.id);
  }

  let formControls: ControlsFieldsType[] = [
    {
      defaultValue: defaultCountrys,
      controlName: 'country',
      type: 'select',
      validationType: 'string',
      validations: [],
      placeHolder: 'Country',
      listValue: 'name',
      listKey: 'id',
      listItems: allCountrys,
      useLocalSearchForDropDown: true,
      searchLabelForDropDown: 'name',
      useStateFunction: countryFunction,
    },
    {
      defaultValue: defaultCompanies,
      controlName: 'Companie',
      type: 'select',
      validationType: 'string',
      validations: [],
      placeHolder: 'Companies',
      listValue: 'companyName',
      listKey: 'id',
      listItems: allCompanies,
      useLocalSearchForDropDown: true,
      searchLabelForDropDown: 'companyName',
      useStateFunction: companieFunction,
    },
  ];

  return (
    <View style={{}}>
      <PopUp
        modalContent={{width: widthPercentage(90)}}
        loading={isloading}
        show={props.showSaerchPopUp}
        setShow={props.setShowSaerchPopUp}
        mainView={
          <>
            <ScrollView
              style={{
                minHeight: hp(30),
                width: widthPercentage(90),
                alignSelf: 'center',
              }}>
              <SearchForm
                controlsFields={formControls}
                onSubmitPrimaryButton={doneFunction}
                stylePrimaryButton={[
                  styles.bottun,
                  {
                    alignItems: 'center',
                    backgroundColor: Colors.secondary,
                    justifyContent: 'center',
                  },
                ]}
                styleSecondaryButton={[
                  styles.bottun,
                  {
                    alignItems: 'center',
                    backgroundColor: Colors.ternary,
                    justifyContent: 'center',
                  },
                ]}
                showSecondaryButton={true}
                onSubmitSecondaryButton={clearFunction}
                // secondaryButton
                submitBtnLabelPrimaryButton="Done"
                submitBtnLabelSecondaryButton="Clear"
              />
            </ScrollView>
          </>
        }
        title={'Search'}
      />
    </View>
  );
}

//  <PopUpTest
//       setShowSaerchPopUp={setShowSaerchPopUp}
//       showSaerchPopUp={showSaerchPopUp}
//       />
