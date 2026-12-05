import {
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import styles from '@/shared/components/TopTabs/TopTabs.styles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { headerSize } from '@/shared/theme/globalStyles';
import { CultureId, arCultureId } from '@/shared/config/env';
import Fonts from '@/shared/theme/typography';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { CustomFlatList } from '@/shared/ui';

export type TabType = {
  tabName: string;
  tabLabel: string;
  tabIcon?: any;
};

export type PropsType = {
  tabs: TabType[];
  defaultTab: string;
  onTabChange: any;
  useIcon?: boolean;
  ActiveTabStyle?: any;
  inactiveTabStyle?: any;
  ActiveColor?: any;
  inactiveColor?: any;
  useIconAndText?: any;
  flatListstyle?: any;
};

const TopTabs = (props: PropsType) => {
  const [activeTab, setActiveTab] = useState(props.defaultTab);



  const isRTLStore: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.isRTL,
  );
  const layoutDirection = isRTLStore;


  const renderItem = ({
    item,
    totalCount,
  }: {
    item: TabType;
    totalCount: number;
  }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          props.onTabChange ? props.onTabChange(item) : '';
          setActiveTab(item.tabName);
        }}
        style={[{
          backgroundColor: 'white',
          height: heightPercentage(8),
          width: widthPercentage(100 / totalCount),
          justifyContent: 'center',
          alignItems: 'center',
          padding: 0,
          borderBottomColor:
            activeTab === item.tabName ? Colors.secondary : Colors.lightTernary,
          borderBottomWidth: activeTab === item.tabName ? heightPercentage(0.4) : heightPercentage(0.4),
        }, activeTab === item.tabName ? props.ActiveTabStyle : props.inactiveTabStyle,
        ]}>
        {
          props.useIconAndText ?
            <View
              style={{ alignItems: 'center', }}
            >
              <item.tabIcon size={headerSize * 1.6} color={activeTab === item.tabName ? Colors.primary : Colors.ternary} />
              <TranslatedText
                style={[styles.textStyle, CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary }, {
                  color: activeTab === item.tabName ? props.ActiveColor ? props.ActiveColor : Colors.primary : props.inactiveColor ? props.inactiveColor : Colors.ternary,
                }]}>
                {item.tabLabel}
              </TranslatedText>
            </View>

            :

            props.useIcon ?
              <item.tabIcon size={headerSize * 1.6} color={activeTab === item.tabName ? Colors.primary : Colors.ternary} />
              :
              <TranslatedText
                style={[styles.textStyle, CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary }, {
                  color: activeTab === item.tabName ? props.ActiveColor ? props.ActiveColor : Colors.primary : props.inactiveColor ? props.inactiveColor : Colors.ternary,
                }]}>
                {item.tabLabel}
              </TranslatedText>}
      </TouchableOpacity>
    );
  };

  return (
    <CustomFlatList
      contentContainerStyle={[
        styles.mainContainer,
        { alignItems: 'center', height: props.inactiveTabStyle.height },
      ]}
      horizontal={true}
      data={props.tabs}
      renderItem={item =>
        renderItem({ item: item.item, totalCount: props.tabs.length })
      }
      keyExtractor={item => item.tabLabel}
      style={props.flatListstyle}
      showsHorizontalScrollIndicator={false}
    />
  );
};

export default TopTabs;
