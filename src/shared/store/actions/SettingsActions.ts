import HttpClient from '@/shared/api/http';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';
export const STOP_LOADING = 'Settings/STOP_LOADING';
export const SET_SETTINGS_CATEGORIES_FOR_HOME =
  'Settings/SET_SETTINGS_CATEGIRIES_FOR_HOME';
export const SET_SETTINGS_CATEGORIES_FOR_SHOP =
  'Settings/SET_SETTINGS_CATEGIRIES_FOR_SHOP';
export const SET_SETTINGS_BRANCHES = 'Settings/SET_SETTINGS_BRANCHES';
export const SET_SETTINGS_BANNER = 'Settings/SET_SETTINGS_BANNER';
export enum CategoriesIdEnum {
  contactUs = 'contactUs',
  // home = 'home',
  homeBanner = 'homeBanner',
  // homeParallax = 'homeParallax',
}
// # STATIC Values from Web Settings .
const homeSettingsDetails = {
  componentName: 'EcommerceCategoriesComponent',
  enPageName: 'Home',
  keyName: 'selectedCategories',
  enSlug: 'Home',
  arSlug: 'الرئيسية',
  arPageName: 'الرئيسية',
};
const contactUsDetails = {
  componentName: 'StaticArticleComponent',
  enPageName: 'Contact Us',
  enSlug: 'contact-us',
  keyName: 'ImagesLink',
  arSlug: 'اتصل-بنا',
  arPageName: 'اتصل بنا',
};
const bannerSettingsDetails = {
  componentName: 'BannerComponent',
  enPageName: 'Mobile_Banner',
  enSlug: 'mobile-banner-en',
  keyName: 'ImagesLink',
  arSlug: 'mobile-banner-ar',
  arPageName: 'Mobile_Banner_AR',
};

const parallaxSettingsDetails = {
  componentName: 'CustomCarouselSliderComponent',
  enPageName: 'Mobile Our collection EN',
  enSlug: 'our-collection-en',
  keyName: 'ImagesLink',
  arSlug: 'our-collection-that-you-love-ar',
  arPageName: 'Mobile Our collection that you love AR',
};

const branchesSettingsDetails = {
  componentName: 'StaticArticleComponent',
  enPageName: 'Contact Us',
  enSlug: 'contact-us',
  keyName: 'ImagesLink',
  arSlug: 'اتصل-بنا',
  arPageName: 'اتصل بنا',
};

export const getSettingsCategoriesIdsFor: any = (categoryFor: string) => {
  return async (dispatch: any, getState: any) => {
    try {
      const currentState: SystemReducerStatesType = getState();
      let httpClient: HttpClient = new HttpClient();
      if (categoryFor == CategoriesIdEnum.homeBanner) {
        const res: any = await httpClient.Post(
          'Pages/GetSpecificSettingForComponent',
          {
            componentName: bannerSettingsDetails.componentName,
            pageName:
              currentState.Language.SelectedLanguage == 'ar'
                ? bannerSettingsDetails.arPageName
                : bannerSettingsDetails.enPageName,
            settingKey: bannerSettingsDetails.keyName,
            slug:
              currentState.Language.SelectedLanguage == 'ar'
                ? bannerSettingsDetails.arSlug
                : bannerSettingsDetails.enSlug,
          },
        );
        const data = res.settings ? JSON.parse(res.settings) : [];
        devLog(data, 'Shop IDS..');
        dispatch({ type: SET_SETTINGS_BANNER, payload: data?.ImagesLink });
      }
    } catch (error) {
      // A.T ** Mark the banner as settled on failure, otherwise the Home
      // skeleton would wait forever when this request errors out.
      if (categoryFor == CategoriesIdEnum.homeBanner) {
        dispatch({ type: SET_SETTINGS_BANNER, payload: [] });
      }
      dispatch({ type: STOP_LOADING });
    }
  };
};
