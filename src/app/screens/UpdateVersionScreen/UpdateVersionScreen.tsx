import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';

import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import {translateKey} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import {storeLink} from '@/shared/store/actions/AndroidVersionActions';
import Fonts from '@/shared/theme/typography';
import { CultureId, arCultureId } from '@/shared/config/env';
import { PrimaryButton } from '@/shared/ui';


const UpdateVersionScreen = ({navigation, route}: any) => {
  const [updateText, setUpdateText] = useState(translateKey('Update'));
  useEffect(() => {}, []);

  const navigateToStore = () => {
    storeLink();
  };

  return (
    <View style={styles.layout}>
      <View style={styles.mainContainer}>
        <View style={styles.topView}>
          <TranslatedText style={[styles.title,CultureId == arCultureId?{}:{fontFamily:Fonts.ternary}]}>
            New Version Available
          </TranslatedText>
        </View>
    
        <View style={styles.body}>
          <PrimaryButton
            style={{
              backgroundColor: Colors.primary,
              borderRadius: hp(0.5) + wp(0.5),
              width: wp(40),
            }}
            onPress={navigateToStore}
            name={updateText}></PrimaryButton>
        </View>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  layout: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 101,
    backgroundColor: Colors.darkYallow,
    width: wp(100),
    height: hp(100),
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContainer: {
    backgroundColor: 'white',
    margin: hp(2) + wp(2),
    borderRadius: hp(1) + wp(1),
    width: wp(90),
    height: hp(35),
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  topView: {
    padding: hp(1.3) + wp(1.3),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  body: {
    padding: hp(2.5),
  },
  title: {
    fontSize: hp(1.7) + wp(1.7),
    color: Colors.primary,
  },
});
export default UpdateVersionScreen;
