import React, { useCallback, useMemo, useState } from 'react';
import { View, TouchableOpacity, Platform, Linking } from 'react-native';
import { Card, CustomRowView, CustomScrollView } from '@/shared/ui';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getUserOptionValue } from '@/shared/utils/helpers';
import { Logout } from '@/shared/store/actions/AuthActions';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/features/profile/components/SocialMedia/SocialMedia.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CyrcleYouTubeIcon from '@/assets/SVGs/CyrcleYouTubeIcon';
import CyrcleFacebookIcon from '@/assets/SVGs/CyrcleFacebookIcon';
import CyrcleXIcon from '@/assets/SVGs/CyrcleXIcon';
import CyrcleInstagramIcon from '@/assets/SVGs/CyrcleInstagramIcon';
import { devLog } from '@/shared/utils/logger';

// **
type InsertResult = {
  success: boolean;
  message?: string;
  insertedData?: any;
};
// **
/** MAIN */
const SocialMedia: React.FC = () => {
  const dispatch = useDispatch();
  const navigate: any = useNavigation();

  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const userOptions = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userOptions,
  );

  const authLoading = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );

  const userAccountLoading = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.isloading,
  );

  const [localLoader, setLocalLoader] = useState(false);

  const refUserOptions = JSON.stringify(userOptions);

  useFocusEffect(
    useCallback(() => {
      devLog('Inside Focus');
      return () => {
        // navigation.pop()
        devLog('Clean up Effect');
      };
    }, [refUserOptions]),
  );

  const customerId = getUserOptionValue(userOptions, 'CustomerId');

  const parseUserInfoDOB = (input?: string): Date | null => {
    if (!input) return null;
    // take "8/21/1971 12:00:00 AM +00:00" -> split by space -> "8/21/1971"
    const datePart = input.split(' ')[0]; // "8/21/1971"
    const [m, d, y] = datePart.split('/').map(Number);
    if (!m || !d || !y) return null;
    return new Date(y, m - 1, d); // local Date (safe for picker/UI)
  };

  const [data, setData] = useState({
    name: userInfo?.fullName,
    nationalId: userInfo?.username,
    dob: parseUserInfoDOB(userInfo?.dateofbirth), // store ISO; convert in UI if needed
    email: userInfo?.email,
    mobile: userInfo?.mobilephone,
    customerId: customerId,
  });

  const logoff = () => {
    dispatch(Logout());
  };

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const insets = useSafeAreaInsets();

  return (
    <CustomScrollView
      contentContainerStyle={styles.main}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      // Helps dismiss on iOS by dragging
      keyboardDismissMode={Platform.OS === 'ios' ? 'on-drag' : 'none'}
    >
      <View style={styles.mainContainer}>
        <Card style={styles.card}>
          <TouchableOpacity onPress={() => {
            Linking.openURL('https://www.facebook.com/firstinsurancecompany')
              .catch(err => devLog('Failed to open URL:', err));
          }}>
            <CustomRowView style={styles.mainCard}>

              <CustomRowView style={styles.iconView}>
                <CyrcleFacebookIcon color={Colors?.primary} size={25} />
              </CustomRowView>
              <CustomRowView style={styles.textView}>
                <TranslatedText>
                  Facebook
                </TranslatedText>
              </CustomRowView>
            </CustomRowView>
          </TouchableOpacity>

        </Card>




        <Card style={styles.card}>
          <TouchableOpacity onPress={() => {
            Linking.openURL('https://www.youtube.com/channel/UCUEvWlnqWcoB6EPrY0VGQSw')
              .catch(err => devLog('Failed to open URL:', err));
          }}>
            <CustomRowView style={styles.mainCard}>

              <CustomRowView style={styles.iconView}>
                <CyrcleYouTubeIcon color={Colors?.primary} size={25} />
              </CustomRowView>
              <CustomRowView style={styles.textView}>
                <TranslatedText>
                  Youtube
                </TranslatedText>
              </CustomRowView>
            </CustomRowView>
          </TouchableOpacity>

        </Card>





        <Card style={styles.card}>
          <TouchableOpacity onPress={() => {
            Linking.openURL('https://twitter.com/first_insurance')
              .catch(err => devLog('Failed to open URL:', err));
          }}>
            <CustomRowView style={styles.mainCard}>

              <CustomRowView style={styles.iconView}>
                <CyrcleXIcon color={Colors?.primary} size={25} />
              </CustomRowView>
              <CustomRowView style={styles.textView}>
                <TranslatedText>
                  X
                </TranslatedText>
              </CustomRowView>
            </CustomRowView>
          </TouchableOpacity>

        </Card>





        <Card style={styles.card}>
          <TouchableOpacity onPress={() => {
            Linking.openURL('https://www.instagram.com/solidarity_fic')
              .catch(err => devLog('Failed to open URL:', err));
          }}>
            <CustomRowView style={styles.mainCard}>

              <CustomRowView style={styles.iconView}>
                <CyrcleInstagramIcon color={Colors?.primary} size={25} />
              </CustomRowView>
              <CustomRowView style={styles.textView}>
                <TranslatedText>
                  Instagram
                </TranslatedText>
              </CustomRowView>
            </CustomRowView>
          </TouchableOpacity>

        </Card>

      </View>
    </CustomScrollView>
  );
};

export default SocialMedia;
