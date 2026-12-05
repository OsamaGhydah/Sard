import { BaseUrlSecondary, CartList, CultureId, DataSourcesIds, arCultureId } from '@/shared/config/env';
import HttpClient from '@/shared/api/http';
import { Linking, Platform } from 'react-native';
import { AppAndroidVersionKey, AppIOSVersionKey } from '@/shared/config/env';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { devLog } from '@/shared/utils/logger';

let originLocation: any = null;

export const InvokeAPI = (dataSourceId: Number, payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('ApiInvoker/Invoke/' + dataSourceId, payload);
};

const getOrigin = () => {
  return Linking.getInitialURL()
    .then(url => {
      if (url) {
        const parsedUrl: any = new URL(url);
        return parsedUrl.origin;
      }
      return null;
    })
    .catch(error => {
      devLog('Error getting origin:', error);
      return null;
    });
};

// Example usage:
getOrigin().then(origin => {
  // // console.log('Origin:', origin);
  originLocation = origin;
});

export const PasswordPolicy = () => {
  let client: HttpClient = new HttpClient();
  return client.Get('PasswordPolicy/GetBySiteId');
};

export const Register = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/register', payload);
};

export const getCountries = () => {
  let client: HttpClient = new HttpClient();
  return client.Get('countries/get-all-countries');
};

export const getCountriesForPhoneNumber = () => {
  let client: HttpClient = new HttpClient();
  return client.Get(BaseUrlSecondary + '/assets/Countries/CountryCodes.json');
};

export const ApplyCoupon = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('cart/apply-coupon', payload);
};

export const shippingOrder = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('/checkout/shipping-order', payload);
};

export const GetCartItemAPI = () => {
  let client: HttpClient = new HttpClient();
  return client.Get(`cart/cart-list/${CartList}`);
};

//=======================================================================================

export const ChangePasswordAPI = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/ChangePassword', payload);
};

// export const CreateUserFromAPI = () => {
//   let client: HttpClient = new HttpClient();
//   return  client.Post('Guest/CreateUser', {})
// };

export const CreateUserFromAPI = (): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    try {
      let client: HttpClient = new HttpClient();

      const result = await client.Post('Guest/CreateUser', {});
      // console.log('RESULT Created User .'); //TraceLog

      if (result) {
        devLog(result, 'Result ......');

        resolve(result);
      } else {
        reject();
      }
    } catch (err) {
      devLog(err, 'Err ...');

      // console.log(err, 'Err Create'); //TraceLog
      reject();
    }
  });
};

export const GetAndroidVersionSync = (): any => {
  const versionKey =
    Platform.OS === 'ios' ? AppIOSVersionKey : AppAndroidVersionKey;

  let client: HttpClient = new HttpClient();
  return client.Get(`General/GetSiteSettings/${versionKey}`);
};

export const DeleteAccount = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/DeleteAccount', payload);
};

export const getAllAttendees = (eventOccurrenceId: any, payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    `EventsOccuranceAttendees/GetAll/${eventOccurrenceId}`,
    payload,
  );
};

export const getEventAdditionalInfo = (eventOccurrenceId: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    `EventOccurrenceAdditionalInfo/GetEventOccurrenceAdditionalInfoByType`,
    eventOccurrenceId,
  );
};

export const GetEventDetails = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`Events/GetEventDetails/${payload}`, {});
};

export const getEventOccurrenceAttendeesCompanies = (OccurrenceId: any) => {
  let client: HttpClient = new HttpClient();
  return client.Get(
    `EventsOccuranceAttendees/EventOccurrenceAttendeesCompanies/${OccurrenceId}`,
  );
};

export const getUserPropertiesId = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Get(
    `apimapper/api/Cp/SetCPUserProperties/${payload.ProductId}/${payload.customerId}/${payload.leadId}/${payload.policyId}/${payload.culture}/${payload.isMobile}/${payload.registrationType}/${payload.deviceId}/${payload.nationalId}`,
  );
};

export const getControlsContainersStep = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Get(
    `CPAPI/api/Containers/GetByCriteria?ComponentId=${payload.ComponentId}`,
  );
};

export const LoadDocumentAttachmentsById = (payload: any) => {
  let client: HttpClient = new HttpClient();
  
  return client.Post(`ApiMapper/API/CRM/LoadDocumentAttachmentsById?attachmentId=${payload.attachmentId}`, {});
};

export const executeCompound = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    'CPAPI/api/Integrations/ExecuteCompoundTransaction',
    payload,
  );
};

export const getRulesByComponentId = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Get(
    `CPAPI/api/Rules/GetRulesByComponentId/${payload.refComId}/${payload.currentStepID}/${payload.CompanyId}`,
  );
};

export const stepSubmit = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`CPAPI/api/Integrations/StepSubmit`, payload);
};

export const uploadTransaction = (formData: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    `CPAPI/api/Integrations/ExecuteUploadTransaction`,
    formData,
    { 'Content-Type-New': 'multipart/form-data' },
  );
};

export const apiMethods: any = {
  1: async (params?: any) => {
    return new Promise(async resolve => {
      const payload = params;
      try {
        let client: HttpClient = new HttpClient();
        const res: any = await client.Post(
          `CPAPI/api/Integrations/LoadDataSource`,
          payload,
        );
        devLog('✅ Success:', res.data);

        resolve(res.data);
      } catch (err: any) {
        devLog('❌ Error:', err.response?.data || err.message);
        resolve([]);
      }
    });
  },
  2: async (params?: any) => {
    return new Promise(async resolve => {
      const payload = params;
      try {
        let client: HttpClient = new HttpClient();
        const res: any = await client.Post(
          `CPAPI/api/Integrations/ExecuteDataTableTransaction`,
          payload,
        );
        devLog('✅ Success:', res.data);

        resolve(res.data);
      } catch (err: any) {
        devLog('❌ Error:', err.response?.data || err.message);
        resolve([]);
      }
    });
  },
  3: (params?: any) => {
    return new Promise(resolve => {
      resolve([
        {
          id: 2,
          value: 'encodedEmail',
          // preValueText: 'Email :',
          // customValueLabel: 'obscureEmail(encodedEmail)',
          // test: 'test',
        },
        {
          id: 1,
          // preValueText: 'Phone Number :',
          value: 'encodedPhoneNumber',
          // customValueLabel: 'obscurePhone(encodedPhoneNumber)',
          // test: 'test',
        },
        {
          id: 3,
          // preValueText: 'Whatsapp',
          value: 'encodedPhoneNumber',
          // customValueLabel: 'obscurePhone(encodedPhoneNumber)',
          // test: 'test',
        },
      ]);
    });
  },
  4: (params?: any) => {
    return new Promise(resolve => {
      InvokeDataSource(DataSourcesIds.GetProviderTypes, {})
        ?.then((res: any) => {
          let nameKey: string = CultureId == arCultureId ? 'NAME2' : 'NAME';
          let hiddenNameKey: string =
            CultureId == arCultureId ? 'NAME' : 'NAME2';
          resolve(
            res.Table1.map((item: any) => {
              return {
                value: item[nameKey],
                key: item.VALUE,
                hiddenNameKey: item[hiddenNameKey],
              };
            }),
          );
        })
        .catch((erorr: any) => {
          devLog(erorr, 'erorr !!!!!!!!');
        });
    });
  },
  5: (params?: any) => {
    return new Promise(resolve => {
      InvokeDataSource(DataSourcesIds.GetSpecialists, {
        pageSize: 10000,
        pageNumber: 1,
        pageCount: 0,
        lang: 1,
      })
        ?.then((res: any) => {
          let nameKey: string = CultureId == arCultureId ? 'NAME2' : 'NAME';
          let hiddenNameKey: string =
            CultureId == arCultureId ? 'NAME' : 'NAME2';
          resolve(
            res.Odataset.Table1.map((item: any) => {
              return {
                value: item[nameKey],
                key: item.ID,
                hiddenNameKey: item[hiddenNameKey],
              };
            }),
          );
        })
        .catch((erorr: any) => {
          devLog(erorr, 'erorr !!!!!!!!');
        });
    });
  },
  6: (params?: any) => {
    return new Promise(resolve => {
      let nameKey: string = CultureId == arCultureId ? 'NAME2' : 'NAME';
      let hiddenNameKey: string = CultureId == arCultureId ? 'NAME' : 'NAME2';
      getAllAreas(params)
        ?.then((res: any) => {
          resolve(
            res.content.map((item: any) => {
              return (item = {
                ...item,
                value: item[nameKey],
                key: item?.['CODE'],
                hiddenNameKey: item[hiddenNameKey],
              });
            }),
          );
        })
        .catch((erorr: any) => {
          devLog(erorr, 'erorr !!!!!!!!');
        });
    });
  },
  7: (params?: any) => {
    return new Promise(resolve => {
      let nameKey: string = CultureId == arCultureId ? 'NAME2' : 'NAME';
      let hiddenNameKey: string = CultureId == arCultureId ? 'NAME' : 'NAME2';
      getAreaOfcity(params)
        ?.then((res: any) => {
          const areasRes = res?.content?.length
            ? res.content.map((item: any) => {
                return (item = {
                  ...item,
                  value: item[nameKey],
                  key: item?.['CODE'],
                  hiddenNameKey: item[hiddenNameKey],
                });
              })
            : [];

          resolve([
            {
              CODE: null,
              NAME: translateKey('All'),
              NAME2: translateKey('All'),
            },
            ...areasRes,
          ]);
        })
        .catch((erorr: any) => {
          devLog(erorr, 'erorr !!!!!!!!');
        });
    });
  },
};

export const getAllAreas = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    `ApiInvoker/Invoke/${DataSourcesIds.GetAllAreas}`,
    payload,
  );
};

export const getAreaOfcity = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`ApiInvoker/Invoke/${DataSourcesIds.AreaOfcity}`, payload);
};

export const GetOrderDetailsAPI = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`Order/User/OrderDetails`, { orderId: payload });
};

export const ExecuteSequanceTransaction = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    'CPAPI/api/Integrations/ExecuteSequanceTransaction',
    payload,
  );
};

export const GeneratePolicyReport = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(
    `ApiInvoker/Invoke/${DataSourcesIds.GENERATEPOLICYREPORT}`,
    payload,
  );
};
