import { extraFunctions, RowControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { useRef, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import {
  pick,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { heightPercentage } from '@/shared/utils/dimensions';
import {
  UploadedDocument,
  UseUploadDocumentArgs,
  UseUploadDocumentReturn,
} from '@/features/kyc/steps/upload-document/UploadDocumentStep.types';
import { openSnackBar } from '@/shared/utils/helpers';
import { FileSource } from '@/features/kyc/steps/upload-document/components/FileSourceSheet/FileSourceSheet';
import { devLog } from '@/shared/utils/logger';
import {
  getCodesByMajorCode,
  uploadCrmAttachment,
} from '@/features/kyc/api/kyc.api';

const hasApiError = (response: any) =>
  !response || response?.IsError === true || response?.isError === true;

const parseMaybeJson = (value: any): any => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const isDocumentTypeItem = (item: any) =>
  !!item &&
  typeof item === 'object' &&
  !Array.isArray(item) &&
  (item.key !== undefined ||
    item.name !== undefined ||
    item.NAME !== undefined ||
    item.ATTACHMENT_TYPE_ID !== undefined ||
    item.CODE !== undefined ||
    item.ID !== undefined);

const normalizeToItems = (value: any): any[] => {
  const parsed = parseMaybeJson(value);
  if (!parsed) return [];

  if (Array.isArray(parsed)) return parsed;

  // API shape:
  // { code: "200", message: "Ok", content: { key, name } }
  // or content: [{ key, name }, ...]
  if (parsed.content !== undefined) {
    return normalizeToItems(parsed.content);
  }

  if (parsed.Data !== undefined) return normalizeToItems(parsed.Data);
  if (parsed.data !== undefined) return normalizeToItems(parsed.data);

  if (isDocumentTypeItem(parsed)) return [parsed];

  return [];
};

const getResponseItems = (response: any): any[] => normalizeToItems(response);

const getCrmAccountId = (additionalDetails: any): number | null => {
  const queue = [additionalDetails];
  const visited = new Set<any>();

  while (queue.length) {
    const current = queue.shift();
    if (!current || typeof current !== 'object' || visited.has(current)) continue;
    visited.add(current);

    const rawId = current.CRM_ACCOUNT_ID ?? current.ACCOUNT_ID;
    const accountId = Number(rawId);
    if (
      rawId !== undefined &&
      rawId !== null &&
      Number.isFinite(accountId) &&
      accountId > 0
    ) {
      return accountId;
    }

    Object.values(current).forEach(value => {
      if (value && typeof value === 'object') queue.push(value);
    });
  }

  return null;
};

// Design: soft grey filled inputs with a light border and grey labels.
const FIELD_BOX = {
  backgroundColor: '#F7F8FA',
  borderColor: '#E5E7EB',
  borderRadius: 12,
};
const FIELD_STYLE = {
  labelStyle: { color: '#4B5563', fontWeight: '400' },
};

const cleanBase64 = (value: any) => {
  const base64 = String(value ?? '');
  return base64.includes(',') ? base64.split(',').pop() ?? '' : base64;
};






export const useUploadDocument = ({
  props,
}: UseUploadDocumentArgs): UseUploadDocumentReturn => {
  const formKey = 'UploadDocument';

  useEffect(() => {
    props.setStepDesciption?.(
      'Upload the required documents to complete your insurance Application.',
    );
  }, []);

  const formRef = useRef<any>(null);
  const [isSourceSheetOpen, setIsSourceSheetOpen] = useState(false);

  // Starting values: Document Type + Notes already submitted on this step
  // (kept in additionalDetails.uploadDocumentFormData, so Back restores them).
  const savedValues = {
    ...props.userData,
    ...props.additionalDetails?.uploadDocumentFormData,
  };
  // Selected files live in additionalDetails so they survive Back/Continue;
  // they are sent to CRM on Continue (uploaded = already sent).
  const documents: UploadedDocument[] =
    props.additionalDetails?.kycDocuments ?? [];
  const setDocuments = (
    update: (current: UploadedDocument[]) => UploadedDocument[],
  ) =>
    props.setAdditionalDetails((previous: any) => ({
      ...previous,
      kycDocuments: update(previous?.kycDocuments ?? []),
    }));

  let formControls: RowControlsFields[] = [

    {
      id: 3,
      showName: false,
      collapsableRow: false,
      key: "selectdocumentType",
      name: "Select Document Type",
      formControls: [
        {
          controlName: 'DOCUMENT_TYPE',
          type: 'select',
          defaultValue: savedValues?.DOCUMENT_TYPE,
          validationType: 'string',
          validations: [{ type: 'required', params: ['Document Type is Required'] }],
          placeHolder: 'Document Type',
          label: 'Document Type',
          ...FIELD_STYLE,
          iconColor: '#6B7280',
          listKey: 'key',
          listValue: 'value',
          listItems: [],
          sourceType: 'api',
        },

        {
          controlName: 'NOTE',
          type: 'textArrya',
          defaultValue: savedValues?.NOTE,
          validationType: 'string',
          validations: [{ type: 'required', params: ['Note is Required'] }],
          placeHolder: 'Enter any notes about the document',
          label: 'Notes',
          ...FIELD_STYLE,
          inputContainerForText: { ...FIELD_BOX, height: heightPercentage(10) },
        },

      ],
    },



  ];


  const fetchDocumentTypes = async () => {
    const response: any = await getCodesByMajorCode({
      MajorCode: 12,
      companyId: 1,
      LangId: 1,
    });

    if (hasApiError(response)) {
      throw new Error(
        response?.ResponseMessage || 'Failed to load document types',
      );
    }

    return getResponseItems(response)
      .filter(isDocumentTypeItem)
      .map((item: any) => ({
        ...item,
        key: String(
          item.key ??
            item.ATTACHMENT_TYPE_ID ??
            item.MINOR_CODE_ID ??
            item.CODE_ID ??
            item.ID ??
            item.MINOR_CODE ??
            item.VALUE ??
            item.CODE,
        ),
        value: String(
          item.name ??
            item.NAME ??
            item.NAME2 ??
            item.MINOR_CODE_NAME ??
            item.CODE_NAME ??
            item.DESCRIPTION ??
            item.DESCRIPTION2 ??
            item.DESC ??
            item.LABEL ??
            item.VALUE_NAME ??
            item.CODE ??
            '',
        ),
      }))
      .filter((item: any) => item.key && item.value);
  };

  const extraFunctions: extraFunctions = {
    fetchFunction: {
      DOCUMENT_TYPE: fetchDocumentTypes,
    },
  };

  // Runs from Continue once Document Type + Notes are valid.
  const onSubmit = async (value: any, isValed: boolean) => {
    if (!isValed) return;

    const crmAccountId = getCrmAccountId(props.additionalDetails);
    // if (!crmAccountId) {
    //   openSnackBar('CRM account ID was not found.', false, true);
    //   return;
    // }

    props.setIsLoading(true);
    try {
      const uploaded: UploadedDocument[] = [];
      for (const document of documents) {
        if (document.uploaded) {
          uploaded.push(document);
          continue;
        }

        const payload = {
          CRM_ACCOUNT_ID: crmAccountId,
          COMPANY_ID: 1,
          ATTACHMENT_TYPE_ID: Number(value.DOCUMENT_TYPE),
          ATTACHMENT_ID: 0,
          CREATED_BY: 'ONLINE',
          DELETED: false,
          UPDATE: false,
          IS_INQUIRY: false,
          NOTES:
            typeof value.NOTE === 'string' && value.NOTE.trim()
              ? value.NOTE.trim()
              : null,
          ATTACHMENT_NAME: document.file.name,
          ATTACHMENT: cleanBase64(document.file.base64),
        };

        const response: any = await uploadCrmAttachment(payload);
        if (hasApiError(response)) {
          throw new Error(
            response?.ResponseMessage ||
              `Failed to upload ${payload.ATTACHMENT_NAME}`,
          );
        }
        uploaded.push({ ...document, uploaded: true, response });
      }

      props.setAdditionalDetails((previous: any) => ({
        ...previous,
        uploadDocumentFormData: value,
        kycDocuments: uploaded,
        crmAttachments: uploaded.map(document => ({
          attachmentTypeId: Number(value.DOCUMENT_TYPE),
          attachmentName: document.file.name,
          notes: value.NOTE,
          response: document.response,
        })),
      }));
      // Awaited: an async continue (e.g. renewal cart creation) keeps the
      // loader up until it finishes instead of the finally hiding it early.
      await props.continueFunc();
    } catch (error: any) {
      openSnackBar(error?.message || 'Something went wrong!', false, true);
    } finally {
      props.setIsLoading(false);
    }
  };

  // Same sources and options as the shared DocumentPicker.
  const getFilesFromSource = async (source: FileSource): Promise<any[]> => {
    if (source === 'files') {
      try {
        return await pick({ allowMultiSelection: true });
      } catch (error) {
        if (!(isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED)) {
          devLog('Document pick failed', error);
        }
        return [];
      }
    }

    if (source === 'camera') {
      const granted =
        Platform.OS !== 'android' ||
        (await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA)) ===
          PermissionsAndroid.RESULTS.GRANTED;
      if (!granted) {
        openSnackBar('Camera permission denied', false, true);
        return [];
      }
    }

    const result =
      source === 'camera'
        ? await launchCamera({ mediaType: 'photo', saveToPhotos: false, quality: 0.2 })
        : await launchImageLibrary({ mediaType: 'photo', selectionLimit: 0, quality: 0.2 });
    if (result.errorCode) {
      openSnackBar(result.errorMessage || 'Could not open the selected source', false, true);
    }
    return (result.assets ?? []).map(asset => ({
      uri: asset.uri,
      name: asset.fileName,
      type: asset.type,
      size: asset.fileSize,
    }));
  };

  const onSelectSource = async (source: FileSource) => {
    setIsSourceSheetOpen(false);
    // Let the sheet finish closing; a native picker opened mid-dismiss
    // (notably on iOS) never appears.
    await new Promise<void>(resolve => setTimeout(resolve, 400));
    const picked = await getFilesFromSource(source);
    if (!picked.length) return;

    try {
      const added: UploadedDocument[] = [];
      for (const pickedFile of picked) {
        added.push({
          file: {
            name: pickedFile.name ?? 'Attachment',
            type: pickedFile.type ?? '',
            size: pickedFile.size ?? 0,
            uri: pickedFile.uri,
            base64: await RNFS.readFile(pickedFile.uri, 'base64'),
          },
          addedOn: new Date().toISOString(),
          uploaded: false,
        });
      }
      setDocuments(current => [...current, ...added]);
    } catch (error) {
      devLog('Reading selected file failed', error);
      openSnackBar('Could not read the selected file.', false, true);
    }
  };

  const openSourceSheet = () => setIsSourceSheetOpen(true);

  const closeSourceSheet = () => setIsSourceSheetOpen(false);

  const onDeleteDocument = (index: number) =>
    setDocuments(current => current.filter((_, i) => i !== index));

  const onContinue = async () => {
    if (!documents.length) {
      openSnackBar('Please upload at least one document.', false, true);
      return;
    }

    await formRef.current?.submitForm();
  };






  return {
    onSubmit,
    formKey,
    formControls,
    formRef,
    openSourceSheet,
    onContinue,
    extraFunctions,
    documents,
    isSourceSheetOpen,
    closeSourceSheet,
    onSelectSource,
    onDeleteDocument,
  };
};
