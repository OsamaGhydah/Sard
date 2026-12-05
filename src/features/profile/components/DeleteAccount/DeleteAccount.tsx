import React, { useState } from 'react';
import { View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Loader } from '@/shared/ui';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { DeleteAccount } from '@/shared/api/apiInvokerController';
import { openSnackBar } from '@/shared/utils/helpers';
import { Logout } from '@/shared/store/actions/AuthActions';
import { Colors } from '@/shared/theme/colors';
import { DeleteAcountForm } from '@/features/profile/components/DeleteAccountForm/DeleteAccountForm';

const DeleteAcount: React.FC = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const authLoading = useSelector((state: SystemReducerStatesType) => state.Auth.isloading);
  const userAccountLoading = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.isloading,
  );
  const [localLoader, setLocalLoader] = useState(false);

  async function onSubmit(values: { password: string }) {
    setLocalLoader(true);
    try {
      await DeleteAccount({ password: values.password });
      navigation.goBack();
      dispatch(Logout());
    } catch (error) {
      openSnackBar('Something went wrong', false, true);
    } finally {
      setLocalLoader(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <DeleteAcountForm onSubmit={onSubmit} />
      <Loader
        loading={authLoading || userAccountLoading || localLoader}
        opacity={0.2}
        color={Colors.white}
      />
    </View>
  );
};

export default DeleteAcount;
