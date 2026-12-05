export interface BaseStepProps {
  additionalDetails: any;
  setAdditionalDetails: (details: any) => void;
  ProductId?: number;
  setIsLoading: (val: boolean) => void;
}

export interface StepProps extends BaseStepProps {
  setStepDesciption?: (text: string) => void;
  continueFunc: () => void;

  backFunc?: any;
  getDataMethod?: any;
  setGetDataMethod?: any;
  setIsLoading: any;
  additionalDetails: any;
  setAdditionalDetails: any;
  userData?: any;
  setUserData?: any;
}

export type UseUploadDocumentArgs = {
  props: StepProps;
};

export type UploadedDocument = {
  file: { name: string; type: string; size: number; uri: string; base64: string };
  addedOn: string;
  // true once sent to CRM (on Continue).
  uploaded: boolean;
  response?: any;
};

export type UseUploadDocumentReturn = {
  onSubmit: (value: any, isValed: boolean) => void;
  openSourceSheet: () => void;
  onContinue: () => void;
  formKey: string;
  formControls: any[];
  formRef: any;
  extraFunctions: any;
  documents: UploadedDocument[];
  isSourceSheetOpen: boolean;
  closeSourceSheet: () => void;
  onSelectSource: (source: import('@/features/kyc/steps/upload-document/components/FileSourceSheet/FileSourceSheet').FileSource) => void;
  onDeleteDocument: (index: number) => void;
};
