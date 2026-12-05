import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { CustomFlatList, CustomRowView } from '@/shared/ui';
import { createStyles } from '@/shared/ui/TopTabsNavigator/TopTabsNavigator.styles';
import useRTLDirection from '@/shared/hooks/useRTL';
import useColors from '@/shared/hooks/useColors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { devLog } from '@/shared/utils/logger';

type PropsType = {
  Items: any[];
  displayKey: string;
  onTabChange: (item: any) => void;
  defaultActiveTab?: string | null;
};

const TopTabsNavigator = (props: PropsType) => {
  const [selectedTab, setSelectedTab] = useState<any>({
    [props.displayKey]: props.defaultActiveTab,
  });
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const layoutDirection = useRTLDirection();

  useEffect(() => {
    if (!props.Items) return;
    if (!selectedTab && props.Items.length > 0) {
      setSelectedTab(props.Items[0]); // Set the first tab as active by default
      props.onTabChange(props.Items[0]);
    }
  }, [props.Items]);

  const handleTabPress = (item: any) => {
    if (
      selectedTab &&
      selectedTab[props.displayKey] == item[props.displayKey]
    ) {
      return;
    }
    setSelectedTab(item);
    props.onTabChange(item);
  };

  const handleTabPressCB = useCallback(handleTabPress, [selectedTab]);

  const renderTabs = ({ item, index }: { item: any; index: number }) => {
    const isActive =
      selectedTab && selectedTab[props.displayKey] == item[props.displayKey];
    devLog(selectedTab, props.displayKey, 'SELECTED TAB');
    devLog(isActive, 'Actice ? ');

    return (
      <CustomRowView style={styles.tabWrapper}>
        {index < props.Items.length - 1 && !layoutDirection && (
          <View style={{}} />
          // <View style={styles.separator} />
        )}

        <TouchableOpacity
          onPress={() => handleTabPressCB(item)}
          style={[styles.tabContainer, isActive && styles.activeTabContainer]}
        >
          <TranslatedText
            style={[
              styles.tabText,
              isActive ? styles.activeTabText : styles.inactiveTabText,
            ]}
          >
            {item[props.displayKey]}
          </TranslatedText>
          {isActive && <View style={styles.activeTabBorder} />}

        </TouchableOpacity>
        {index < props.Items.length && index > 0 && layoutDirection && (
          // <View style={styles.separator} />
          <View style={{}} />
        )}
      </CustomRowView>
    );
  };

  return (
    <View style={styles.tabBarContainer}>
      <CustomFlatList
        renderItem={renderTabs}
        data={layoutDirection ? props?.Items : props?.Items}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabListContainer}
        keyExtractor={(item, index) => index.toString()}
      />
    </View>
  );
};

export default TopTabsNavigator;
