import React from 'react';
import { Colors } from '@/shared/theme/colors';
import { Image, TouchableOpacity, View } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import GlobalStyles, { headerSize, insideMargin } from '@/shared/theme/globalStyles';
import { CustomFlippedView, CustomRowView } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import FicBranches from '@/features/branches/components/FicBranches/FicBranches';

export default function BranchesScreen({ navigation }: any) {
  return (
    <CustomLayout
      screenContentStyle={{
        backgroundColor: Colors.white,
      }}
      hideBackButton={true}
      headerSectionsContainer={{
        backgroundColor: Colors.white,
        borderBottomWidth: widthPercentage(0.5),
        borderColor: Colors.primary,
      }}
      hideScreenTitle={true}
      hideBackgroundImage={true}
      headerText={'PersonalInformation'}
      leftComponent={
        <View
          style={{
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            alignItems: 'flex-end',
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              GlobalStyles.flexRowCenter,
              { marginHorizontal: insideMargin },
            ]}
          >
            <CustomRowView>
              <CustomFlippedView>
                <ArrowLeft
                  size={heightPercentage(2.3) + widthPercentage(2.3)}
                  color={Colors.primary}
                />
              </CustomFlippedView>
              <TranslatedText
                style={{
                  color: Colors.primary,
                  fontSize: headerSize * 1.2,
                  marginHorizontal: insideMargin,
                }}
              >
                Back
              </TranslatedText>
            </CustomRowView>
          </TouchableOpacity>
        </View>
      }
      rightComponent={
        <CustomRowView
          style={{
            alignItems: 'center',
            width: '100%',
            height: '100%',
            justifyContent: 'flex-end',
            // flex: 1,
          }}
        >
          <Image
            source={require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png')}
            style={{
              width: widthPercentage(25),
              height: widthPercentage(20),
              resizeMode: 'contain',
              // marginEnd: insideMargin,
            }}
          />
        </CustomRowView>
      }
    >
      {/* <MyProfile /> */}

      {/* <Branches /> */}
      <FicBranches />
    </CustomLayout>
  );
}
