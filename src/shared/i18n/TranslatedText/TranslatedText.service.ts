import {CultureId, arCultureId, enCultureId} from '@/shared/config/env';
import HttpClient from '@/shared/api/http';
import {storeDispatch} from '@/shared/store/root';
import {TranslationDataRetirved} from '@/shared/store/actions/TranslationActions';
import {setStopLoading} from '@/shared/store/actions/LanguageActions';

const Client: HttpClient = new HttpClient();

const SLUG_NANE = 'mobile';
const AR_SLUG_NAME = 'mobile_AR';

export const translateKey = (keyName: string) => {
  const key = slugTranslatedKeys[keyName] || sharedSlugKeys[keyName] || null;
  if (!key) {
    slugTranslatedKeys = {...slugTranslatedKeys, [keyName]: keyName};
    insertTranslatedKey(keyName);
    return keyName;
  }
  return key;
};

export const getLocalizationKeys = async () => {
  let retries = 3; // Number of retries
  // console.log('BEFORE WHILE GET LOCALAIZATION'); //traceLog

  while (retries > 0) {
    // console.log('WHILE INSIDE LOCLAIZATION'); //traceLog

    try {
      const res: any = await Client.Post('Localization/GetSlugLocalization', {
        slug:
          CultureId === enCultureId
            ? SLUG_NANE
            : CultureId === arCultureId
            ? AR_SLUG_NAME
            : '',
      });

      slugTranslatedKeys = {...res.SlugResources};
      sharedSlugKeys = {...res.SharedResources};

      storeDispatch(TranslationDataRetirved());
      storeDispatch(setStopLoading());

      return; // Exit function on success
    } catch (err: any) {
      // Decrease retries on each retry attempt
      retries--;

      // Log the error for debugging purposes and showing alert .
      // console.log(`Error in getLocalizationKeys: ${err}`); //TraceLog
      // Alert.alert("Netwirk Err < Retry ")

      if (err.code === 'ERR_NETWORK' && retries > 0) {
        // Retry only on network errors and if retries are left
        // console.log('BEFORE PRONISE RESOLVE'); //traceLog

        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 seconds delay
      } else {
        // Exit function immediately on non-network error or no retries left
        // console.log('Non-network error or no retries left. Exiting retry loop.'); //TraceLog
        storeDispatch(TranslationDataRetirved());
        return; // Exit function without throwing the error
      }
    }
  }
};

const insertTranslatedKey = async (keyName: string) => {
  try {
    if (!keyName)
      {
        return;
      }
    const res = await Client.Post('Localization/ScanResource', {
      key: keyName,
      component: null,
      group: null,
      slug:
        CultureId === enCultureId
          ? SLUG_NANE
          : CultureId === arCultureId
          ? AR_SLUG_NAME
          : '',
    });
  } catch (err) {}
};

let slugTranslatedKeys: any = {};
let sharedSlugKeys: any = {};
