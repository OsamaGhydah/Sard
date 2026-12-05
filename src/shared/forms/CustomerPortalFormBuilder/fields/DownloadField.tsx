// components/formFields/ButtonField.tsx
import React, { useMemo, useState } from 'react';
import { Alert, PermissionsAndroid, Platform, View } from 'react-native';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';
import { PrimaryButton } from '@/shared/ui';
import { useDispatch, useSelector } from 'react-redux';
import GlobalStyles from '@/shared/theme/globalStyles';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import useColors from '@/shared/hooks/useColors';
import { ExecuteSequanceTransaction } from '@/shared/api/apiInvokerController';
import RNFS from 'react-native-fs';
import { downloadFile } from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';

interface DownloadFieldProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  fieldState: any;
  key: any;
  Attributes: any;
  formKey: any;
}

const DownloadField = ({
  item,
  key,
  Attributes,
  fieldName,
  fieldState,
  formKey,
  setFieldValue,
  value,
  inputRefs
}: DownloadFieldProps) => {


  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId
  );
  const StepperState: any = useSelector(
    (state: SystemReducerStatesType) => state.DynamicStepper[Attributes.stepperKey]
  );

  const formState: any = useSelector(
    (state: SystemReducerStatesType) => state.CustomerPortalFormBuilder[formKey]
  );

  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const dispatch = useDispatch();

  const [isLoading, setisLoading] = useState(false);



  const getFileExtensionFromBase64 = (base64: string): string => {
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

  const cleanBase64 = (base64: string): string => {
    return base64.includes(',') ? base64.split(',')[1] : base64;
  };

  const requestAndroidPermission = async (): Promise<boolean> => {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);

      const readGranted =
        granted['android.permission.READ_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED;
      const writeGranted =
        granted['android.permission.WRITE_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED;

      return readGranted && writeGranted;
    } catch (error) {
      devLog('Permission request error:', error);
      return false;
    }
  };

  // 📥 الدالة النهائية للتحميل من base64
  const downloadBase64FileAuto = async (base64: string) => {
    try {
      // 1️⃣ تأكد من الصلاحيات
      if (Platform.OS === 'android') {
        const hasPermission = await requestAndroidPermission();
        if (!hasPermission) {
          Alert.alert(
            'Permission denied',
            'Cannot save file without storage permission.'
          );
          return;
        }
      }

      // 2️⃣ استخرج الامتداد ونظف البيانات
      const extension = getFileExtensionFromBase64(base64);
      const pureBase64 = cleanBase64(base64);

      // 3️⃣ حدّد مكان التخزين واسم الملف
      const fileName = `File_${Date.now()}.${extension}`;
      const path =
        Platform.OS === 'android'
          ? `${RNFS.DownloadDirectoryPath}/${fileName}`
          : `${RNFS.DocumentDirectoryPath}/${fileName}`;

      // 4️⃣ اكتب الملف فعليًا
      await RNFS.writeFile(path, pureBase64, 'base64');

      // 5️⃣ أعرض رسالة نجاح
      Alert.alert('✅ File saved successfully', `Path:\n${path}`);
      devLog('File saved at:', path);

      return path;
    } catch (error) {
      devLog('Error downloading base64 file:', error);
      Alert.alert('❌ Download failed', 'Something went wrong while saving the file.');
    }
  };



  async function onPress() {
    setisLoading(true)
    const SequenceNo = item.extraInformation?.integrationId
    const userPropertiesId = UserPropertiesId;
    const stepFormValues = formState.formValue;
    const refCompId = StepperState.currentStep.refComponentId;

    const payloade = {
      userPropertiesId: userPropertiesId,
      sequenceId: SequenceNo,
      stepFormValues: [
        {
          refCompId: refCompId,
          formValue: stepFormValues,
        },
      ],
      documentTypeId: 0,
      files: [],
    };

    let res = await ExecuteSequanceTransaction(payloade)
    const extension: any = getFileExtensionFromBase64(res?.data);
    const fileName = `File_${Date.now()}.${extension}`;
    downloadFile(
      'base64',
      fileName,
      extension,
      '',
      res?.data,
      dispatch,

    );
    setisLoading(false)

  }

  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      <PrimaryButton
        style={[styles.button, GlobalStyles.globalButton1, item?.ButtonStyle]}
        onPress={onPress}
        name={item?.label}
        textStyle={item?.textStyle}
        loading={isLoading}
      />
    </View>
  );
};



export default DownloadField;
