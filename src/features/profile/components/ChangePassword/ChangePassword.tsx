import React, { useState } from 'react';
import { View } from 'react-native';
import { Loader } from '@/shared/ui';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { ChangePasswordForm } from '@/features/profile/components/ChangePasswordForm/ChangePasswordForm';
import { ChangePasswordAPI } from '@/shared/api/apiInvokerController';
import { openSnackBar } from '@/shared/utils/helpers';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '@/shared/theme/colors';
import { devLog } from '@/shared/utils/logger';

const ChangePassword: React.FC = () => {
  const navigation = useNavigation();

  const authLoading = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );

  const userAccountLoading = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.isloading,
  );

  const UserInfo: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );
  const [localLoader, setLocalLoader] = useState(false);

  // const Colors = useColors();

  async function onSubmit(values: any, isValid: boolean) {
    devLog(values, 'Values .');

    setLocalLoader(true);
    try {
      await ChangePasswordAPI({
        Username: UserInfo.username,
        OldPassword: values.oldPassword,
        NewPassword: values.password,
        ConfirmPassword: values.confirmPassword,
        ReasonChangStatus: 1,
      });

      openSnackBar('password change successfully', true, true);
      navigation.goBack();
    } catch (error) {
      openSnackBar('Something went wrong', false, true);
    } finally {
      setLocalLoader(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <ChangePasswordForm onSubmit={onSubmit} />
      <Loader
        loading={authLoading || userAccountLoading || localLoader}
        opacity={0.2}
        color={Colors.white}
      />
    </View>
  );
};

export default ChangePassword;
