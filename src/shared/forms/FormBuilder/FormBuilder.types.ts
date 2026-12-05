import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { labelType, visibilityType } from '@/shared/forms/FormBuilder/FormFieldEnum';

// ✅ Validation Types
export type ValidationType =
  | 'max'
  | 'min'
  | 'required'
  | 'matches'
  | 'test'
  | 'email'
  | 'phoneNumber'
  | 'matchField'
  | 'parts' ;

export type ValidationProps = {
  type: ValidationType;
  params: any[];
};

// ✅ Supported Field Types
export type FieldType =
  | 'select'
  | 'text'
  | 'date'
  | 'texAtrea'
  | 'radio'
  | 'phoneNumber'
  | 'button'
  | 'label'
  | 'linkButton'
  | 'checkBox'
  | 'DataTable'
  | 'FileUpload'
  | 'password'
  | 'OCR'
  | 'Download';

// | 'document'
// | 'quantity'
// | 'children'
// | 'MultiSelectList'
// | 'MultiValueInput'

// ✅ Keyboard Type
export type KeyboardType =
  | 'default'
  | 'email-address'
  | 'numeric'
  | 'phone-pad'
  | 'decimal-pad';

// ✅ Utility Types
export type FunctionWithParamsType = (...args: any[]) => void;

// Select Props فقط إذا النوع select
type SelectDependencyProps = {
  sourceType: 'static' | 'api';
} & (
  | {
      sourceType: 'static';
      listItems: any[];
      dataSource?: never;
      apiParams?: never;
    }
  | {
      sourceType: 'api';
      listItems?: never;
      dataSource: number;
      apiParams: ApiParam[];
    }
);

// باقي الخصائص العامة للدبندنسي
type BaseDependencyConfig = {
  dependentField: string;
  focus?: boolean;
  show?: boolean;
  hide?: boolean;
  resetValue?: boolean;
  disable?: boolean;
  enable?: boolean;
  id?: number | string;
  value?: any;
};

// union حسب النوع
export type DependencyConfig =
  | (BaseDependencyConfig & {
      type: 'select';
      selectProps: SelectDependencyProps;
      targetKey?: any;
      dependencyActionType?: any;
    })
  | (BaseDependencyConfig & { type: Exclude<FieldType, 'select'> });

// ✅ Base for all fields
export interface BaseField {
  controlName: string;
  type: FieldType;
  label?: string;
  placeHolder?: string;
  defaultValue: any;
  validationType: 'string' | 'number' | 'date' | 'non' | 'array';
  validations: ValidationProps[];
  dependencies?: DependencyConfig[];
  dependencyType?: 'id' | 'always' | 'value';
  hiddenField?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  iconColor?: string;
  iconDisabled?: boolean;
  labelStyle?: any;
  roles?: any;
}

type colsType = {
  field: string;
  header: string;
  editable: string;
  hidden: string;
  languageResource: any[];
};

type ApiParamStatic = {
  type: 'parameter';
  value: any;
  target: string;
};

type ApiParamFromStore = {
  type: 'fromStore';
  reducer: keyof SystemReducerStatesType;
  path: string[];
  target: string;
};

type ApiParamFormValues = {
  type: 'formValues';
  target: string;
  targetKey: string;
};

export type ApiParam = ApiParamFromStore | ApiParamStatic | ApiParamFormValues;

export interface TextField extends BaseField {
  type: 'text';
  keyboardType?: KeyboardType;
  secureTextEntry?: boolean;
  sourceType?: 'static' | 'api' | 'dependency';
  dataSource?: number;
  apiParams?: ApiParam[];
  icon?: any;
  iconSize?: any;
  disabledContainerInput?: any;
  inputContainer?: any;
}

export interface OCRField extends BaseField {
  type: 'OCR';
  disabledContainerInput?: any;
  inputContainer?: any;
  pattern: any;
  flags?: any;
}

export interface PasswordInputField extends BaseField {
  type: 'password';
  iconSize?: any;
  disabledContainerInput?: any;
  inputContainer?: any;
}

type FileUploadFieldExtraInformation = {
  integrationId?: string | number;
  documentTypeId?: string | number;
  componentId?: string | number;
  deleteintegrationId?: string | number;
};

type DataTableFieldExtraInformation = {
  loadSequenceId: string | number;
  editSequenceId: string | number;
  deleteSequenceId: string | number;
  dataKey: string | number;
  editComponentId: string | number;
  HideDeleteBtn: string | number;
  HideEditBtn: string | number;
  isMapButton: string | number;
  isViewButton: string | number;
};

type SelectFieldExtraInformation = {
  executeEvent?: boolean;
  SequenceNo?: number | string;
  postActions?: string;
  callEST?: boolean;
  loadBefore?: boolean;
  loadAfter?: boolean;
};

type ButtonFieldExtraInformation = {
  subFormGroupKeys?: any;
  integrationId?: any;
  targetComponentId?: any;
  affectedControlKeys?: any;
};

type LabelFieldExtraInformation = {
  DynamicAPI?: any;
};

type DownloadFieldExtraInformation = {
  integrationId?: any;
};

export interface FileUploadField extends BaseField {
  type: 'FileUpload';
  fileType?: any;
  submitAttchmentFunction?: any;
  modalTitle?: string;
  openfileButtonText?: string;
  submitAttchmentText?: string;
  fileResponse?: any;
  onDownloadPress?: any;
  onEyeIconPress?: any;
  hideDownloadIcon?: boolean;
  hideEyeIcon?: boolean;
  placeHolder?: string;
  closeModalAfterAdd?: any;
  hidePrimaryBtn?: boolean;
  hideSecondaryBtn?: boolean;
  browseBtnText?: string;

  extraInformation?: FileUploadFieldExtraInformation;

  multiple?: boolean;
  hideCancelIcon?: boolean;
  onCancelAttacment?: any;
}

export interface TexAtreaField extends BaseField {
  type: 'texAtrea';
  keyboardType?: KeyboardType;
  secureTextEntry?: boolean;
}

export interface DataTableField extends BaseField {
  type: 'DataTable';
  deleteLabel: string;
  editLabel: string;
  cols: colsType[];
  extraInformation?: DataTableFieldExtraInformation;
}

export interface SelectField extends BaseField {
  type: 'select';
  listKey: string;
  listValue: string;
  sourceType: 'static' | 'api' | 'dependency';
  listItems?: any[];
  dataSource?: number;
  apiParams?: ApiParam[];
  getOptions?: (values: any) => Promise<any[]> | any[];
  searchable?: boolean;
  useLocalSearch?: boolean;
  searchLabel?: string;
  notRemovable?: boolean;
  extraInformation?: SelectFieldExtraInformation;
}

export interface RadioField extends BaseField {
  type: 'radio';
  activeColor?: string;
  listItems?: any;
  useCircleButton?: any;
  touchableOpacityStyle?: any;
  mainContainerStyle?: any;
  textColer?: any;
  listKey: string;
  listValue: string;

  sourceType: 'static' | 'api' | 'dependency';
  dataSource?: number;
  apiParams?: ApiParam[];
}

export interface DateField extends BaseField {
  type: 'date';
  modeForDate?: string;
  dateValue?: any;
  dateContainerStyles?: any;
  maximumDate?: string;
  minimumDate?: string;
}

export interface PhoneNumberField extends BaseField {
  type: 'phoneNumber';
  defaultCountryCode?: string;
  usePrefix?: boolean;
  keyboardType?: KeyboardType;

  listLabelForPhoneNumber?: any;
  listValueForPhoneNumber?: any;
  searchLabelForPhoneNumber?: any;

  inputForPhoneNumber?: any;
}

export interface CheckBoxField extends BaseField {
  type: 'checkBox';
  checkboxChildren?: any;
  placeHolder: any;
}

export interface LabelField extends BaseField {
  type: 'label';
  visibilityType: visibilityType;
  value: string;
  labelType: labelType;
  imageUrl?: any;
  extraInformation?: LabelFieldExtraInformation;
}

export interface ButtonField extends BaseField {
  type: 'button';
  onPress: string;
  ButtonStyle?: any;
  textStyle?: any;
  extraInformation?: ButtonFieldExtraInformation;
}

export interface DownloadField extends BaseField {
  type: 'Download';
  onPress: string;
  ButtonStyle?: any;
  textStyle?: any;
  extraInformation?: DownloadFieldExtraInformation;
}

export interface LinkButtonField extends BaseField {
  type: 'linkButton';
  url: any;
  ButtonStyle?: any;
  textStyle?: any;
}

// ✅ Add other types as needed... (radio, checkbox, etc.)

// ✅ Combined Union Type
export type ControlsFields =
  | TextField
  | SelectField
  | DateField
  | PhoneNumberField
  | RadioField
  | CheckBoxField
  | LabelField
  | TexAtreaField
  | ButtonField
  | LinkButtonField
  | FileUploadField
  | PasswordInputField
  | OCRField
  | DownloadField;

// | DocumentField | etc...

export type RowControlsFields = {
  name: string;
  formControls: ControlsFields[];
  showName: boolean;
  defaultCollapsed: any;
  collapsableRow: any;
  key: string;
  id: number;
};

type BaseFormProps = {
  reRenderKey?: any;

  useAsStaticForm?: boolean;

  onSubmitPrimaryButton?: FunctionWithParamsType;
  submitBtnLabelPrimaryButton?: string;
  onSubmitSecondaryButton?: FunctionWithParamsType;
  submitBtnLabelSecondaryButton?: string;

  showSecondaryButton?: boolean;
  disabledPrimaryButton?: boolean;
  disabledSecondaryButton?: boolean;
  hidePrimaryButton?: boolean;

  // Document Modal
  primaryButtonTextForDocument?: string;
  SecondaryButtonTextForDocument?: string;
  titleForDocument?: string;
  SecondaryButtonFunctionForDocument?: any;
  hideDocumentEyeIcon?: boolean;
  hideDocumentDonwloadIcon?: boolean;
  onDocumentDownloadIcon?: FunctionWithParamsType;
  onDocumentEyeIcon?: FunctionWithParamsType;
  hideDocumentPrimaryBtn?: boolean;
  hideDocumentSecondaryBtn?: boolean;
  documnetBrowseBtnText?: string;
  closeDocumentModalAfterAdd?: boolean;
  placeHolderForDocument?: string;
  enableTakePhotos?: boolean;
  enableGallaryAccess?: boolean;
  setFileResponse?: any;

  // Buttons
  stylePrimaryButton?: Object;
  styleSecondaryButton?: Object;
  styleSecondaryButtonText?: any;
  stylePrimaryButtonText?: any;
  buttonContainerStyle?: any;
  loadingPrimaryButton?: boolean;
  loadingSecondaryButton?: boolean;
  childrenSecondaryButton?: any;
  childrenPrimaryButton?: any;
  stopHandleSubmitForSecondaryButton?: boolean;
  stopHandleSubmitForPrimaryButton?: boolean;

  // Styling
  inputStylesForSelect?: any;
  dropdownStylesForSelect?: any;
  boxStylesForSelect?: any;
  allInputContainerStyle?: any;
  mainContainerStyle?: any;
  formContainerStyle?: any;

  // Formik
  formikRef?: any;
  formKey: string | number;
  refComponentId?: string | number;

  useHalfScreenModalForPhoneNumber?: any;
  selectButtonStyleForPhoneNumber?: any;

  StepId?: string;
  extraInformation?: ExtraInformationState;
  updateExtraInformationState?: any;
  mainContainer?: any;

  customViewContent?: any;
  extraFunctions?: extraFunctions;
};
type NormalFormProps = BaseFormProps & {
  useRowForm?: false;
  controlsFields: ControlsFields[];
};

type RowFormProps = BaseFormProps & {
  useRowForm: true;
  controlsFields: RowControlsFields[];
};

export type FormProps = NormalFormProps | RowFormProps;

export type extraFunctions = {
  iconFunction?: any;
  onBlur?: any;
  onChange?: any;
  onClick?: any;
};

export const skipTypes = [''];

export type ExtraInformationState = {
  refComponentId: string | number;
  dataKey: string | number;
  sequenceId: string | number;
  controlName: string | number;
  showFormBuilderPopup: boolean;
  isUpdat: boolean;
  controls: ControlsFields[];
  TableName: string | number;
  documentRes: any;
};
