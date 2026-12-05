import React, { useMemo } from 'react';
import { createStyles } from '@/shared/components/VerificationCard/VerificationCard.styles';
import {
  Card,
  CustomColumnView,
  CustomRowView,
  CustomText,
} from '@/shared/ui';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import useColors from '@/shared/hooks/useColors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { headerSize } from '@/shared/theme/globalStyles';
import { TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Icons } from '@/assets/SVGs/IconMapper';

export type PropsType = {
  onPress: any;
  header: string;
  text: string;
  icon: string;
  select: boolean;
};

const VerificationCard = (props: PropsType) => {

  const UserInfo: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const isLoggedIn = !UserInfo.isGuestUser;


  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const IconComp = Icons[props.icon as keyof typeof Icons];


  return (
    <CustomColumnView style={styles.mainContainer}>
      <CustomRowView style={styles.headerContainer}>
        <TranslatedText style={styles.headerText}>
          {props.header}
        </TranslatedText>
      </CustomRowView>


      <TouchableOpacity style={{width:'100%'}} activeOpacity={.8} onPress={props.onPress}>
        <Card style={[styles.card,props.select && styles.selectCard,]}>
          <CustomRowView>
            <View style={styles.iconContainer}>
              <IconComp
                color={Colors.primary}
                size={widthPercentage(2) + heightPercentage(2)}
              />
            </View>

            <CustomRowView style={{
              height: widthPercentage(3) + heightPercentage(3), alignItems: 'center', justifyContent: 'center'
            }}>
              <CustomText style={{ fontSize: headerSize }}>
                {props.text}
              </CustomText>
            </CustomRowView>
          </CustomRowView>
        </Card>

      </TouchableOpacity>

    </CustomColumnView>


  );
};

export default VerificationCard;
