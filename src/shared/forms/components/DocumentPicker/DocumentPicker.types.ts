import { FunctionWithParamsType } from '@/shared/types/common';

export type DocumentPickerPropsType = {
  title?: string;
  buttonText?: string;
  hideDownloadIcon?: boolean;
  hideEyeIcon?: boolean;
  onDownloadPress?: FunctionWithParamsType;
  onEyeIconPress?: FunctionWithParamsType;
  enableTakePhotos?: boolean;
  enableGallaryAccess?: boolean;

  hideCancelIcon?: boolean;
  onCancelAttacment?: FunctionWithParamsType;
  multiple?: boolean;

  setFieldValue: any;
  item: any;
  onChangeFunction?: FunctionWithParamsType;
  value: any;
  disabled: any;
};
