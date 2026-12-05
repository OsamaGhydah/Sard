import { FunctionWithParamsType } from "@/shared/types/common";

export type CustomDocumentPickerPropsType = {
  fileParentResponse?: any;
  setFileResponse?: any;
  title?: string;
  primaryButtonText?: string;
  SecondaryButtonText?: string;
  SecondaryButtonFunction?: any;
  hideDownloadIcon?: boolean;
  hideEyeIcon?: boolean;
  onDownloadPress?: FunctionWithParamsType;
  onEyeIconPress?: FunctionWithParamsType;
  browseBtnText?: string;
  closeModalAfterAdd?: boolean;
  hidePrimaryBtn?: boolean;
  hideSecondaryBtn?: boolean;
  placeHolder?: string;
  placeholderTextColor?: string;
  //
  enableTakePhotos?: boolean;
  enableGallaryAccess?: boolean;

  hideCancelIcon?: boolean;
  onCancelAttacment?: FunctionWithParamsType;
  multiple?: boolean;
  storeFileNameOnly?: boolean;
  storeFileObjectWithBase64?: boolean;

  setFieldValue: any
  item: any
};


  export type FileCheckResult = {
    finalUri: string | null;
    isImage: boolean;
    isFile: boolean;
    fileType: string | null;
  };