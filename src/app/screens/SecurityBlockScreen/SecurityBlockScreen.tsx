import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CustomText } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';

/**
 * Generic production-safe block UI (no technical detection details).
 */
const SecurityBlockScreen = () => {
  return (
    <View style={styles.layout}>
      <View style={styles.card}>
        <CustomText style={styles.title}>Unable to Continue</CustomText>
        <CustomText style={styles.message}>
          For security reasons, this app cannot run in this environment.
        </CustomText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.darkYallow,
    paddingHorizontal: wp(6),
  },
  card: {
    width: wp(88),
    alignItems: 'center',
    borderRadius: hp(1.5) + wp(1.5),
    backgroundColor: Colors.white,
    paddingHorizontal: wp(6),
    paddingVertical: hp(4),
  },
  title: {
    color: Colors.primary,
    fontSize: hp(2.8),
    fontWeight: '700',
    marginBottom: hp(2),
    textAlign: 'center',
  },
  message: {
    color: Colors.black,
    fontSize: hp(1.9),
    lineHeight: hp(2.7),
    textAlign: 'center',
  },
});

export default SecurityBlockScreen;
