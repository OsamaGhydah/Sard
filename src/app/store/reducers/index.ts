import { combineReducers } from 'redux';
import { AuthStateType, AuthReducer } from '@/shared/store/reducers/AuthReducer';
import { MediaReducer, MediaManagerStateType } from '@/shared/store/reducers/MediaManagerReducer';
import { ToasterReducer, ToasterStateType } from '@/shared/store/reducers/ToasterReducer';
import { CartReducer, CartStateType } from '@/shared/store/reducers/CartReducer';
import {
  ProductDetailsReducer,
  ProductDetailsReducerType,
} from '@/shared/store/shop/reducers/ProductDetailsReducer';
import {
  CategoryItemsReducer,
  CategoryItemsReducerType,
} from '@/shared/store/shop/reducers/CategoryItemsReducer';
import {
  UserAccountReducer,
  UserAccountReducerType,
} from '@/shared/store/reducers/UserAccountReducer';
import {
  AndroidVersionReducer,
  AndroidVersionStateType,
} from '@/shared/store/reducers/AndroidVersionReducer';
import {
  LocalStorageReducer,
  LocalStorageReducerType,
} from '@/shared/store/reducers/LocalStorageReducer';
import {
  TranslationReducer,
  TranslationReducerType,
} from '@/shared/store/reducers/TranslationReducer';
import {
  NotificationReducer,
  NotificationReducerType,
} from '@/shared/store/reducers/NotificationReducer';
import { SettingsReducer, SettingsReducerType } from '@/shared/store/reducers/SettingsReducer';
import { NavigationReducer, NavigationReducerType } from '@/shared/store/reducers/NavigationReducer';
import { LanguageReducer, LanguageReducerStateType } from '@/shared/store/reducers/LanguageReducer';
import { EventsReducer, EventsReducerStateType } from '@/features/events/store/EventsReducer';
import { ColorsReducer, ColorsReducerStateType } from '@/shared/store/reducers/ColorsReducer';
import { PresenceHubReducer, PresenceHubStateType } from '@/features/chat/store/PresenceHubReducer';
import {
  ApiInvokerControllerReducerType,
  ApiInvokerControllerReducer,
} from '@/shared/store/reducers/ApiInvokerControllerReducer';
import { FormBuilderStateType, FormBuilderReducer } from '@/shared/forms/store/FormBuilderReducer';
import {
  DynamicStepperReducer,
  DynamicStepperStateType,
} from '@/shared/store/reducers/DynamicStepperReducer';
import { SOAReducer, SOAReducerType } from '@/features/policies/store/SOAReducer';
import { ClaimsReducer, ClaimsReducerType } from '@/features/claims/store/ClaimsReducer';
import {
  IntegrationReducer,
  IntegrationReducerType,
} from '@/shared/store/reducers/IntegrationReducer';
import { PaginatedListsScopedState } from '@/shared/components/PaginatedList/PaginatedList.types';
import { PaginatedListReducer } from '@/shared/store/reducers/PaginatedListReducers';
import {
  DynamicFormBuilderStateType,
  DynamicFormBuilderReducer,
} from '@/shared/forms/store/DynamicFormBuilderReducer';
import { CustomerPortalFormBuilderReducer, CustomerPortalFormBuilderStateType } from '@/shared/forms/store/CustomerPortalFormBuilderReducer';

export type SystemReducerStatesType = {
  AndroidVersion: AndroidVersionStateType;
  Auth: AuthStateType;
  Media: MediaManagerStateType;
  Toaster: ToasterStateType;
  Cart: CartStateType;
  ProductDetails: ProductDetailsReducerType;
  CategoryItems: CategoryItemsReducerType;
  UserAccount: UserAccountReducerType;
  LocalStorage: LocalStorageReducerType;
  Translation: TranslationReducerType;
  Notification: NotificationReducerType;
  Settings: SettingsReducerType;
  Navigation: NavigationReducerType;
  Language: LanguageReducerStateType;
  Events: EventsReducerStateType;
  Colors: ColorsReducerStateType;
  PresenceHub: PresenceHubStateType;
  FormBuilder: FormBuilderStateType;
  ApiInvokerController: ApiInvokerControllerReducerType;
  DynamicStepper: DynamicStepperStateType;
  SOA: SOAReducerType;
  Claims: ClaimsReducerType;
  Integration: IntegrationReducerType;
  PaginatedList: PaginatedListsScopedState;
  DynamicFormBuilder: DynamicFormBuilderStateType;
  CustomerPortalFormBuilder: CustomerPortalFormBuilderStateType;
};

let Reducers = {
  Auth: AuthReducer,
  Media: MediaReducer,
  Toaster: ToasterReducer,
  Cart: CartReducer,
  ProductDetails: ProductDetailsReducer,
  CategoryItems: CategoryItemsReducer,
  UserAccount: UserAccountReducer,
  AndroidVersion: AndroidVersionReducer,
  LocalStorage: LocalStorageReducer,
  Translation: TranslationReducer,
  Notification: NotificationReducer,
  Settings: SettingsReducer,
  Navigation: NavigationReducer,
  Language: LanguageReducer,
  Events: EventsReducer,
  Colors: ColorsReducer,
  PresenceHub: PresenceHubReducer,
  FormBuilder: FormBuilderReducer,
  ApiInvokerController: ApiInvokerControllerReducer,
  DynamicStepper: DynamicStepperReducer,
  SOA: SOAReducer,
  Claims: ClaimsReducer,
  Integration: IntegrationReducer,
  PaginatedList: PaginatedListReducer,
  DynamicFormBuilder: DynamicFormBuilderReducer,
  CustomerPortalFormBuilder: CustomerPortalFormBuilderReducer,
};
let Combined = combineReducers(Reducers);

export default Combined;

// Make the full state shape visible to shared/ and features/ through '@/shared/store/root'.
declare module '@/shared/store/root' {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface RootState extends SystemReducerStatesType {}
}
