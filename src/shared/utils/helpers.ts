// import RNFetchBlob from 'rn-fetch-blob';
import RNFS from 'react-native-fs';

import { showMessage } from 'react-native-flash-message';

import { localNotification } from '@/shared/lib/notifications';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  ControlsFields,
  FieldType,
  TextField,
  TexAtreaField,
  SelectField,
  RadioField,
  CheckBoxField,
  DateField,
  PhoneNumberField,
  LabelField,
  ButtonField,
  LinkButtonField,
  DataTableField,
  FileUploadField,
  DownloadField,
} from '@/shared/forms/FormBuilder/FormBuilder.types';
import {
  ControlType,
  SourceType,
  visibilityType,
} from '@/shared/forms/FormBuilder/FormFieldEnum';
import { ApiParam } from '@/shared/hooks/useApiParams';
import { arCultureId, CultureId } from '@/shared/config/env';
import { Colors } from '@/shared/theme/colors';
import { devLog } from '@/shared/utils/logger';
type DownloadType = 'url' | 'base64';
type FileExtension = 'docx' | 'xlsx' | 'pdf' | 'png' | null; // ✅ Added 'png'

export const downloadFile = async (
  downloadType: DownloadType,
  fileName: string,
  fileExtension?: FileExtension,
  fileUrl?: string,
  base64?: string,
  dispatch?: any,
) => {
  const fileId = Math.floor(Date.now() / 1000);
  const downloadDirectory =
    RNFS.DownloadDirectoryPath || RNFS.DocumentDirectoryPath;

  try {
    if (Platform.OS === 'android') {
      const isAllowToDownload: any =
        await checkAndroidPermissionForDownloadFiles();

      // console.log(isAllowToDownload,'isAllowToDownload $$$$');

      // if (!isAllowToDownload) return;
    }
  } catch (err) {
    devLog('Permission error:', err);
    return;
  }

  // ✅ Default to 'png' if fileExtension is null
  const extension = fileExtension ?? 'png';
  const filePath = `${downloadDirectory}/${fileName}_${fileId}.${extension}`;

  if (downloadType === 'url' && fileUrl) {
    RNFS.downloadFile({
      fromUrl: fileUrl,
      toFile: filePath,
    })
      .promise.then(res => {
        if (res.statusCode === 200) {
          openSnackBar('File has been downloaded', true, true);
          localNotification('', 'File has been downloaded');
        } else {
          devLog('Download failed. Status code:', res.statusCode);
          openSnackBar(
            'Something went wrong while downloading the file',
            false,
            true,
          );
        }
      })
      .catch(error => {
        devLog('Error during download:', error);
        openSnackBar(
          'Something went wrong while downloading the file',
          false,
          true,
        );
      });
  } else if (downloadType === 'base64' && base64) {
    RNFS.writeFile(filePath, base64, 'base64')
      .then(() => {
        openSnackBar('File has been downloaded', true, true);
        localNotification(
          'File has been downloaded successfully',
          'File has been downloaded',
        );
      })
      .catch(err => {
        devLog('Error saving base64 file:', err);
        openSnackBar(
          'Something went wrong while downloading the file',
          false,
          true,
        );
      });
  } else {
    devLog('Invalid download type or missing data.');
    openSnackBar('Invalid download request', false, true);
  }
};
// === Files Download .
const checkAndroidPermissionForDownloadFiles = async () => {
  // Required For Android <= 10 ;
  try {
    const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
    const a = await PermissionsAndroid.request(permission);
    // // console.log(a, 'PERMS');

    Promise.resolve();
  } catch (error) {
    Promise.reject(error);
  }
};
// ===
export const openSnackBar = (
  message: string,
  isSuccess: boolean,
  useTranslate?: boolean,
  backgroundColor?: string,
  textColor?: string,
  style?: any,
) => {
  if (useTranslate) {
    message = translateKey(message);
  }

  showMessage({
    type: isSuccess ? 'success' : 'danger',
    message: message,
    style: [
      {
        // height: Platform.OS == 'android' ? heightPercentage(8) : undefined,
      },
      style,
    ],
    // Only override the type's palette when a caller asks for it (e.g. the
    // yellow OCR quality warning, which is neither success nor an error).
    ...(backgroundColor ? { backgroundColor } : {}),
    ...(textColor ? { color: textColor } : {}),
  });
};

// === OCR (scanDocument / API 71) accuracy gate.
// The endpoint reports how confidently it read the document via
// accuracy_percentage. Below this threshold the extracted fields are
// unreliable, so journeys warn the user instead of populating the form.
export const OCR_MIN_ACCURACY = 70;

export const getOcrAccuracy = (res: any): number => {
  const raw =
    res?.content?.content?.accuracy_percentage ??
    res?.content?.accuracy_percentage ??
    res?.accuracy_percentage;
  const value = typeof raw === 'string' ? parseFloat(raw) : raw;
  return typeof value === 'number' && !isNaN(value) ? value : NaN;
};

// True only when an accuracy was reported and it is under the threshold; a
// response without accuracy_percentage must not block the journey.
export const isOcrAccuracyTooLow = (res: any): boolean => {
  const accuracy = getOcrAccuracy(res);
  return !isNaN(accuracy) && accuracy < OCR_MIN_ACCURACY;
};

// Yellow (not red) so the user reads it as "the photo was unclear, retake it"
// rather than "your data is invalid".
export const openOcrAccuracyWarning = () =>
  openSnackBar(
    'Image quality is too low to read the document, please retake a clearer photo',
    false,
    true,
    Colors.yallow,
    // Dark text: white on amber is ~2:1 contrast and unreadable in sunlight.
    Colors.darker,
  );

export const formatDate = (dateString: Date) => {
  const date = new Date(dateString);

  if (date.getFullYear() === 1) return 'Invalid Date'; // Handle "0001-01-01" case

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

/** Umm al-Qura first (common in region); falls back to generic Islamic tabular if unsupported. */
function hijriCalendarParts(date: Date): { y: string; m: string; d: string } | null {
  const calendars = ['islamic-umalqura', 'islamic'] as const;
  for (const calendar of calendars) {
    try {
      const dtf = new Intl.DateTimeFormat('en-US', {
        calendar,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const parts = dtf.formatToParts(date);
      const get = (t: string) => parts.find((p) => p.type === t)?.value;
      const y = get('year');
      const m = get('month');
      const d = get('day');
      if (y && m && d) {
        return { y, m, d };
      }
    } catch {
      // try next calendar
    }
  }
  return null;
}

/** Hijri date as `yyyy-mm-dd` (e.g. same shape as `HijriBirthDate: '1416-10-02'`). */
export const formatHijriDateISO = (input: Date | string): string => {
  const date = new Date(input);
  if (isNaN(date.getTime())) {
    return '';
  }
  const p = hijriCalendarParts(date);
  return p ? `${p.y}-${p.m}-${p.d}` : '';
};

export const getTimeWithoutSeconds = (timestamp: string): string => {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const isDefaultDate = (dateStr: string) => {
  return (
    new Date(dateStr).getTime() === new Date('0001-01-01T00:00:00Z').getTime()
  );
};

export const getNestedValueFromPath = (obj: any, path: string[]) => {
  return path?.reduce((acc, key) => acc?.[key], obj);
};

export function transformControlsFromServer(
  raw: any,
  arrayOfStepLoadRes: any,
  rulesRes: any,
  typeFormControls: string = 'SPD',
): ControlsFields[] {
  let formControls: any;
  if (typeFormControls === 'SPD') {
    formControls = sortByOrder(raw?.spdContainers);
  } else {
    formControls = sortByOrder(raw);
  }
  function parseOptionsSafely(input: any) {
    try {
      if (typeof input !== 'string') return input;

      let value: any = input.trim().replace(/[\u0000-\u001F]+/g, '');

      while (typeof value === 'string') {
        value = value.replace(/^"|"$/g, '');
        value = JSON.parse(value);
      }

      return value;
    } catch {
      return null;
    } 
  }


  const mapOptionsByCulture = (options:any, arId:any, storeId:any) =>
  options.map((o:any) => {
    const lang = o.languageResource?.find(
      (l:any) => l.lang === (arId === storeId ? "ar-sa" : "en-US")
    );
    return { ...o, label: lang?.label ?? o.label, value: lang?.value ?? o.value };
  });

  const mapControlTypeToFieldType = (type: number): FieldType | undefined => {
    const mapping: Record<number, FieldType> = {
      [ControlType.text]: 'text',
      [ControlType.select]: 'select',
      [ControlType.date]: 'date',
      [ControlType.checkBox]: 'checkBox',
      [ControlType.phoneNumber]: 'phoneNumber',
      [ControlType.radio]: 'radio',
      [ControlType.label]: 'label',
      [ControlType.texAtrea]: 'texAtrea',
      [ControlType.button]: 'button',
      [ControlType.linkButton]: 'linkButton',
      [ControlType.DataTable]: 'DataTable',
      [ControlType.FileUpload]: 'FileUpload',
      [ControlType.Download]: 'Download',
    };

    return mapping[type];
  };

  function getDateFromToday(daysInput: string | number): string {
    const days =
      typeof daysInput === 'string' ? parseInt(daysInput, 10) : daysInput;

    if (isNaN(days)) {
      devLog('Invalid input for days:', daysInput);
      return '';
    }

    const today = new Date();
    today.setDate(today.getDate() + days);

    if (isNaN(today.getTime())) {
      devLog('Calculated date is invalid');
      return '';
    }
    return today.toISOString().split('T')[0];
  }

  function mapValidatorsToYup(item: any) {
    if (item.validators.length) {
      let validatorArray = item.validators.map((validator: any) => {
        const message = validator.messages;
        switch (validator.type) {
          case 1:
            if (item?.required) {
              return { type: 'required', params: [message || 'required!!!'] };
            } else {
              return null;
            }

          case 2:
            if (item?.pattern) {
              return {
                type: 'matches',
                params: [
                  item?.pattern,
                  message || `pattern : ${item?.pattern}`,
                ],
              };
            } else {
              return null;
            }

          case 3:
            if (item?.maxlength) {
              return {
                type: 'max',
                params: [
                  item?.maxlength,
                  message || `maxlength : ${item?.maxlength}`,
                ],
              };
            } else {
              return null;
            }
          case 4:
            if (item?.minlength) {
              return {
                type: 'min',
                params: [
                  item?.minlength,
                  message || `minlength : ${item?.minlength}`,
                ],
              };
            } else {
              return null;
            }

          case 5:
            if (item?.required) {
              return { type: 'required', params: [message || 'required!!!'] };
            } else {
              return null;
            }

          case 6:
            if (
              item?.min !== undefined &&
              item?.min !== null &&
              item?.min !== ''
            ) {
              return {
                type: 'minValue',
                params: [item?.min, message || `min : ${item?.min}`],
              };
            } else {
              return null;
            }
          case 7:
            if (
              item?.max !== undefined &&
              item?.max !== null &&
              item?.max !== ''
            ) {
              return {
                type: 'maxValue',
                params: [item?.max, message || `max : ${item?.max}`],
              };
            } else {
              return null;
            }
          default:
            return null;
        }
      });

      return validatorArray.filter(Boolean);
    } else {
      return [];
    }
  }

  let arrayOfRow: any = formControls?.map((containers: any) => {
    let controlsArray: any;
    if (typeFormControls === 'SPD') {
      controlsArray = containers?.spdFormControls;
    } else {
      controlsArray = containers?.sstFormControls;
    }
    let arrayOfControls = controlsArray
      ?.map((controls: any) => {
        const parsedOptions = parseOptionsSafely(controls.options);
        const fieldType = mapControlTypeToFieldType(parsedOptions?.controlType);
        const Roles = rulesRes.filter((e: any) =>
          e.sstConditions?.some(
            (condition: any) => condition.referenceKey === parsedOptions?.key,
          ),
        );

        if (!parsedOptions || !fieldType) return null;
        
        const validations = mapValidatorsToYup(parsedOptions);
        let defaultValue: any;
        if (typeFormControls === 'SPD') {
          defaultValue =
            parsedOptions?.key in arrayOfStepLoadRes
              ? arrayOfStepLoadRes?.[parsedOptions?.key]
              : parsedOptions.defaultValue;
        } else {
          defaultValue =
            parsedOptions?.key in arrayOfStepLoadRes
              ? arrayOfStepLoadRes?.[parsedOptions?.key]
              : parsedOptions.defaultValue;
        }

        const base = {
          order: parsedOptions.order,
          controlName: parsedOptions?.key,
          label: parsedOptions.name,
          placeHolder: parsedOptions.placeholder
            ? parsedOptions.placeholder
            : parsedOptions.name,
          validationType: 'string',
          validations: validations,
          defaultValue: defaultValue,
          hiddenField: !parsedOptions.visible,
          disabled: parsedOptions.disabled,
          sourceType: 'static',
          roles: Roles,
        };

        switch (fieldType) {
          case 'text':
            return {
              ...base,
              type: 'text',
              keyboardType: 'default',
            } as TextField;

          case 'texAtrea':
            return {
              ...base,
              type: 'texAtrea',
              keyboardType: 'default',
            } as TexAtreaField;

          case 'select':
            if (parsedOptions.optionSource === SourceType['api']) {
              return {
                ...base,
                type: 'select',
                listItems: [],
                listKey: 'value',
                listValue: 'label',
                useLocalSearch: true,
                searchable: true,
                notRemovable: true,
                searchLabel: 'label',
                affectedControls: parsedOptions.affectedControls,
                sourceType: SourceType[parsedOptions.optionSource],
                dataSource: 1,
                apiParams: [
                  {
                    reducer: 'UserAccount',
                    path: ['userPropertiesId'],
                    target: 'userPropertiesId',
                    type: 'fromStore',
                  },
                  {
                    value: parsedOptions.integrationId.toString(),
                    target: 'integrationSetttingId',
                    type: 'parameter',
                  },
                ],
                extraInformation: {
                  SequenceNo: parsedOptions.SequenceNo,
                  executeEvent: parsedOptions.executeEvent,
                  postActions: parsedOptions.postActions,
                  callEST: parsedOptions.callEST
                    ? parsedOptions.callEST
                    : false,
                  loadBefore: parsedOptions.loadBefore
                    ? parsedOptions.loadBefore
                    : parsedOptions.loadAfter
                      ? false
                      : true,
                  loadAfter: parsedOptions.loadAfter
                    ? parsedOptions.loadAfter
                    : false,
                },
              } as SelectField;
            } else {
              return {
                ...base,
                type: 'select',
                listItems: mapOptionsByCulture(parsedOptions.options, arCultureId, CultureId),
                listKey: 'value',
                listValue: 'label',
                searchable: true,
                sourceType: SourceType[parsedOptions.optionSource],
                notRemovable: true,
                searchLabel: 'label',
                affectedControls: parsedOptions.affectedControls,
                extraInformation: {
                  SequenceNo: parsedOptions.SequenceNo,
                  executeEvent: parsedOptions.executeEvent,
                  postActions: parsedOptions.postActions,
                },
              } as SelectField;
            }

          case 'radio':
            return {
              ...base,
              type: 'radio',
              listItems: parsedOptions.options,
              listKey: 'value',
              listValue: 'label',
              sourceType: 'static',
            } as RadioField;

          case 'checkBox':
            return {
              ...base,
              type: 'checkBox',
              label:undefined,
            } as CheckBoxField;

          case 'date':
            return {
              ...base,
              type: 'date',
              maximumDate:
                parsedOptions.currentDate &&
                getDateFromToday(parsedOptions?.maxDays),
              minimumDate:
                parsedOptions.currentDate &&
                getDateFromToday(parsedOptions?.minDays),
            } as DateField;

          case 'phoneNumber':
            return {
              ...base,
              type: 'phoneNumber',
              defaultCountryCode: 'JO',
              keyboardType: 'phone-pad',
            } as PhoneNumberField;

          case 'label':
            return {
              ...base,
              type: 'label',
              visibilityType: parsedOptions.visibilityType,
              value:
                parsedOptions.visibilityType === visibilityType.web
                  ? parsedOptions.value
                  : parsedOptions.name,
              labelType: parsedOptions.labelType,
              imageUrl: parsedOptions.imageUrl,
              hiddenField:
                parsedOptions.visibilityType === visibilityType.web
                  ? true
                  : !parsedOptions.visible,

              extraInformation: {
                DynamicAPI: parsedOptions.DynamicAPI,
              },
            } as LabelField;

          case 'button':
            if (parsedOptions.hasSubFormGroup) {
              return {
                ...base,
                type: 'button',
                onPress: parsedOptions.postActions,
                extraInformation: {
                  subFormGroupKeys: parsedOptions.subFormGroupKeys,
                  integrationId: parsedOptions.integrationId,
                  targetComponentId: parsedOptions.targetComponentId,
                  affectedControlKeys: parsedOptions.affectedControlKeys,
                },
                validationType: parsedOptions?.subFormGroupKeys?.length
                  ? 'non'
                  : 'string',
              } as ButtonField;
            } else {
              return {
                ...base,
                type: 'button',
                onPress: parsedOptions.postActions,
                extraInformation: {},
                validations: [],
              } as ButtonField;
            }

          case 'linkButton':
            return {
              ...base,
              type: 'linkButton',
              url: parsedOptions?.url ?? '',
            } as LinkButtonField;

          case 'Download':
            return {
              ...base,
              type: 'Download',
              onPress: '6',
              extraInformation: {
                integrationId: parsedOptions.integrationId,
              },
            } as DownloadField;

          case 'DataTable':
            return {
              ...base,
              type: 'DataTable',
              deleteLabel: parsedOptions.deleteLabel,
              editLabel: parsedOptions.editLabel,
              cols: parsedOptions.cols,
              dataSource: 2,
              apiParams: [
                {
                  reducer: 'UserAccount',
                  path: ['userPropertiesId'],
                  target: 'userPropertiesId',
                  type: 'fromStore',
                },
                {
                  value: parsedOptions.integrationId.toString(),
                  target: 'integrationSetttingId',
                  type: 'parameter',
                },
              ],
              listItems: [],
              sourceType: 'api',
              validations: [],
              extraInformation: {
                loadSequenceId: parsedOptions.loadSequenceId,
                editSequenceId: parsedOptions.editSequenceId,
                deleteSequenceId: parsedOptions.deleteSequenceId,
                dataKey: parsedOptions.dataKey,
                editComponentId: parsedOptions.editComponentId,
                HideDeleteBtn: parsedOptions.HideDeleteBtn,
                HideEditBtn: parsedOptions.HideEditBtn,
                isMapButton: parsedOptions.isMapButton,
                isViewButton: parsedOptions.isViewButton,
                attachmentId: parsedOptions.attachmentId,
              },
            } as DataTableField;

          case 'FileUpload':
            return {
              ...base,
              type: 'FileUpload',
              submitAttchmentFunction: 5,
              modalTitle: parsedOptions.name,

              hideDownloadIcon: true,
              hideEyeIcon: true,
              closeModalAfterAdd: true,

              fileResponse: parsedOptions.files,
              openfileButtonText: parsedOptions.chooseLabel,
              submitAttchmentText: parsedOptions.cancelLabel,
              placeHolder: parsedOptions.name,
              multiple: parsedOptions.multiple,
              fileType: parsedOptions.fileType,
              hideCancelIcon: false,
              onCancelAttacment: 4,
              extraInformation: {
                integrationId: parsedOptions.integrationId,
                documentTypeId: parsedOptions.documentTypeId,
                componentId: parsedOptions.componentId,
                deleteintegrationId: parsedOptions.deleteintegrationId,
              },
            } as FileUploadField;

          default:
            return null;
        }
      })
      .filter(Boolean) as ControlsFields[];
    if (typeFormControls === 'SPD') {
      return {
        name: containers.name,
        formControls: arrayOfControls,
        showName: containers.showName,
        defaultCollapsed: containers.defaultCollapsed,
        collapsableRow: containers.collapsableRow,
        key: containers?.key,
        id: containers.id,
      };
    } else {
      return arrayOfControls;
    }
  });
  if (typeFormControls === 'SPD') {
    return arrayOfRow;
  } else {
    const flatArray = arrayOfRow.flat();
    return flatArray;
  }
}

export const flattenFormValues = (dataArray: any) => {
  const mergedValues = {};

  for (const item of dataArray) {
    if (item.formValue && typeof item.formValue === 'object') {
      Object.assign(mergedValues, item.formValue);
    }
  }

  return mergedValues;
};

export const sortByOrder = (array: any[]) => {
  return array?.sort((a, b) => a.order - b.order);
};

export const buildApiParams = (
  apiParamsConfig: ApiParam[] = [],
  reduxState: any,
): Record<string, any> => {
  const params: Record<string, any> = {};

  apiParamsConfig.forEach((param: any) => {
    if (param.type === 'fromStore') {
      const reducerState = reduxState?.[param?.reducer];
      const nestedValue = getNestedValueFromPath(reducerState, param.path);
      params[param.target] = nestedValue;
    } else if (param.type === 'parameter') {
      params[param.target] = param.value;
    }
  });

  return params;
};

/**
 * Returns today's date and the date from a given number of years ago.
 *
 * @param yearsBack - Number of years to go back
 * @returns Object with `today` and `pastDate` properties
 */
export function getTodayAndPastDateByYears(yearsBack: number): {
  today: Date;
  pastDate: Date;
} {
  const today = new Date();
  const pastDate = new Date(today);
  pastDate.setFullYear(today.getFullYear() - yearsBack);

  return {
    today,
    pastDate,
  };
}

/** ISO from DateTextInput: `YYYY-MM-DDTHH:mm:ss` (take date part only). */
const ISO_DOB_PREFIX = /^(\d{4})-(\d{1,2})-(\d{1,2})/;

/**
 * Parses DOB from medical/travel forms: ISO (`YYYY-MM-DD` / `YYYY-MM-DDTHH:mm:ss`)
 * or `dd/mm/yyyy` / `dd-mm-yyyy`. Returns a local calendar date.
 */
export function parseDateOfBirthToLocalDate(value: string): Date | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const iso = trimmed.match(ISO_DOB_PREFIX);
  if (iso) {
    const year = parseInt(iso[1], 10);
    const month = parseInt(iso[2], 10) - 1;
    const day = parseInt(iso[3], 10);
    const dob = new Date(year, month, day);
    return isNaN(dob.getTime()) ? undefined : dob;
  }

  const parts = trimmed.split(/[/-]/);
  if (parts.length < 3) return undefined;
  const d = parseInt(parts[0] || '0', 10);
  const m = parseInt(parts[1] || '0', 10) - 1;
  const yRaw = parts[2] || '0';
  const year = parseInt(yRaw.length === 2 ? '20' + yRaw : yRaw, 10);
  const dob = new Date(year, m, d);
  return isNaN(dob.getTime()) ? undefined : dob;
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

/** Same calendar shape as `DateTextInput` after pick: local `YYYY-MM-DDTHH:mm:ss`. */
export function formatLocalDateTimeForForm(date: Date): string {
  if (isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate(),
  )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/**
 * Parses DOB strings that are not plain ISO or `dd/mm` — e.g. .NET
 * `M/d/yyyy h:mm:ss tt` with optional offset. Matches `DateTextInput` slash rules:
 * if both day and month are ≤ 12, treats as **M/D/Y** (US / typical API).
 */
function parseSlashOrDotNetDateString(trimmed: string): Date | undefined {
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const datePart = tokens[0];
  if (!datePart?.includes('/')) return undefined;

  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  const timeToken = tokens.find(t => /^\d{1,2}:\d{1,2}/.test(t));
  if (timeToken) {
    const segs = timeToken.split(':').map(x => parseInt(x, 10));
    hours = segs[0] || 0;
    minutes = segs[1] || 0;
    seconds = segs[2] || 0;
    const meridiem = tokens.find(
      t => t.toUpperCase() === 'AM' || t.toUpperCase() === 'PM',
    );
    if (meridiem?.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (meridiem?.toUpperCase() === 'AM' && hours === 12) hours = 0;
  }

  const seg = datePart.split('/').map(s => s.trim());
  if (seg.length < 3) return undefined;
  const n1 = parseInt(seg[0], 10);
  const n2 = parseInt(seg[1], 10);
  const year = parseInt(seg[2], 10);
  if (!year || isNaN(n1) || isNaN(n2)) return undefined;

  let month0: number;
  let day: number;
  if (n1 > 12) {
    day = n1;
    month0 = n2 - 1;
  } else if (n2 > 12) {
    month0 = n1 - 1;
    day = n2;
  } else {
    month0 = n1 - 1;
    day = n2;
  }

  const d = new Date(year, month0, day, hours, minutes, seconds);
  return isNaN(d.getTime()) ? undefined : d;
}

function parseDateOfBirthFlexible(trimmed: string): Date | undefined {
  if (!trimmed) return undefined;

  if (ISO_DOB_PREFIX.test(trimmed)) {
    if (trimmed.includes('T')) {
      const d = new Date(trimmed);
      return isNaN(d.getTime()) ? undefined : d;
    }
    return parseDateOfBirthToLocalDate(trimmed);
  }

  const slash = parseSlashOrDotNetDateString(trimmed);
  if (slash) return slash;

  const fromCtor = new Date(trimmed);
  if (!isNaN(fromCtor.getTime())) return fromCtor;

  return parseDateOfBirthToLocalDate(trimmed);
}

/**
 * Normalizes any DOB string (user profile, cart, picker) to local
 * `YYYY-MM-DDTHH:mm:ss` like `DateTextInput`, so `formatHijriDate*` / `new Date` behave consistently.
 * For display as `dd/mm/yyyy`, use {@link formatDate} on the parsed `Date`.
 */
export function normalizeDateOfBirthInput(
  value: string | null | undefined,
): string {
  if (value == null || String(value).trim() === '') return '';
  const d = parseDateOfBirthFlexible(String(value).trim());
  if (!d) return '';
  return formatLocalDateTimeForForm(d);
}

export function getAgeFromDateOfBirthString(
  dateOfBirth?: string,
): number | undefined {
  const dob = dateOfBirth ? parseDateOfBirthToLocalDate(dateOfBirth) : undefined;
  if (!dob) return undefined;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  if (
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
  ) {
    age--;
  }
  return age;
}

export const getUserOptionValue = (
  options: Array<{ propertyName: string; value: any }>,
  key: string,
): any | undefined => {
  if (!options?.length) return null;
  const found = options.find(option => option.propertyName === key);
  return found?.value;
};

export const openExternalURL = async (url: string) => {
  try {
    if (Platform.OS == 'android') {
      const browserUrl = `googlechrome://navigate?url=${url}`;
      await Linking.openURL(browserUrl);
    } else {
      await Linking.openURL(url);
    }
  } catch (err) {
    devLog('Err on Open URL', err);
  }
};

export const isBase64 = (str: string) => {
  if (!str) return false;

  if (/^(http|https|file|content):\/\//.test(str)) return false;

  const base64Prefixes = ['/9j/', 'iVBORw0KG', 'JVBERi0'];
  if (base64Prefixes.some(prefix => str.startsWith(prefix))) return true;

  return false;
};

export const getFileExtensionFromBase64 = (base64: string): string => {
  const match = base64.match(/^data:(.+);base64,/);
  if (!match) return 'pdf'; // default لو مفيش نوع واضح
  const mimeType = match[1];
 
  switch (mimeType) {
    case 'application/pdf':
      return 'pdf';
    case 'image/png':
      return 'png';
    case 'image/jpeg':
      return 'jpg';
    case 'text/plain':
      return 'txt';
    case 'application/vnd.ms-excel':
      return 'xls';
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return 'xlsx';
    default:
      return 'bin'; // غير معروف
  }
};


// Serializes a date as a plain calendar date (YYYY-MM-DD) using the LOCAL
// calendar fields. `toISOString()` converts to UTC first, which shifts a
// midnight-local date back one day for UTC+3 (Amman) — a date of birth typed
// as 04/12/1988 would otherwise reach the backend as 03/12/1988.
export const toDateOnly = (value?: string | Date | null): string => {
  if (!value) return '';

  // Already a bare calendar date (possibly with a time part we must drop).
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) return '';

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
};
