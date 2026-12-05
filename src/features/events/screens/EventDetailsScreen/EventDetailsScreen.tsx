import { RefreshLoader, TopTabsNavigator } from '@/shared/ui';
import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import MainLayout from '@/shared/layout/MainLayout/MainLayout';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import AdditionalInfo from '@/features/events/components/AdditionalInfo/AdditionalInfo';
import {
  getAllEventData,
  getCategoriesByTypeId,
} from '@/features/events/store/EventsActions';
import { heightPercentage } from '@/shared/utils/dimensions';
import { outsideMargin } from '@/shared/theme/globalStyles';
import AboutEvent from '@/features/events/components/AboutEvent/AboutEvent';
import StraightSlider from '@/shared/components/StraightSlider/StraightSlider';
import EventAttendees from '@/features/events/components/EventAttendees/EventAttendees';



export enum DataEnum {
  TextHTML = 1,
  Banner = 2,
  Agenda = 3,
  Partner = 4,
}

const enum TabsEnum {
  Attendees = 1,
  About,
  AdditionalDetails,
  Partners,
}

const EventDetailsScreen = (props: any) => {
  const dispatch = useDispatch();
  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );
  const cultureId: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.cultureId,
  );
  const isLoading = useSelector(
    (state: SystemReducerStatesType) => state.Events.allDataLoading,
  );
  const HomeBanner: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Media.homeBannerImages,
  );

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  const eventDetails: any = useSelector(
    (state: SystemReducerStatesType) => state.Events.eventDetails,
  );

  const [refreshing, setRefreshing] = useState(false); // Pull-to-refresh state
  useEffect(() => {
    fetchEventData();
  }, [cultureId]);

  const [tabs, setTabs] = useState<any>([]);

  useEffect(() => {
    let newTabs: any = [
      { name: 'Attendees', id: TabsEnum.Attendees },
      { name: 'About', id: TabsEnum.About },
    ];

    if (eventDetails?.eventOccurrence?.hasAdditionalInfoPartner) {
      newTabs.unshift({ name: 'Partners', id: TabsEnum.Partners });
    } if (
      eventDetails?.eventOccurrence?.hasAdditionalInfoBanner ||
      eventDetails?.eventOccurrence?.hasAdditionalInfo
    ) {
      newTabs.unshift({
        name: 'Notes',
        id: TabsEnum.AdditionalDetails,
      });
    }

    setTabs(newTabs);
  }, [eventDetails]);

  const fetchEventData = async () => {
    setRefreshing(true);
    await dispatch(
      getAllEventData(props.route.params?.OccurrenceId ?? 1, Colors),
    );
    await dispatch(getCategoriesByTypeId());
    setRefreshing(false);
  };

  const isLoggedIn = !isGuestUser;


  const [activeTab, setActiveTab] = useState<any>({
    name: 'About',
    id: TabsEnum.About,
  });

  const tabChangeHandler = (item: any) => {
    setActiveTab(() => {
      return { name: item.name, id: item.id };
    });
  };


  return (
    <MainLayout
      useRefreshControl={true}
      hideBackgroundImage={true}
      screenContentStyle={styles.container}
      headerText={'Event Details'}
      showHeaderAfterScroll={false}
      fetchEventData={fetchEventData}
      refreshing={refreshing}>
      <View style={styles.mainContainer}>
        <RefreshLoader loading={refreshing} />
        <StraightSlider
          Colors={Colors}
          height={heightPercentage(30)}
          HomeBanner={HomeBanner}
        />
        <View style={styles.TopTabsContainer}>
          <TopTabsNavigator
            displayKey="name"
            Items={tabs}
            onTabChange={tabChangeHandler}
            defaultActiveTab={activeTab.name}
          />
        </View>

        {activeTab?.id === TabsEnum.About ? (
          <AboutEvent />
        ) : activeTab?.id === TabsEnum.Attendees ? (
          <EventAttendees refreshing={refreshing} />
        ) : activeTab?.id === TabsEnum.AdditionalDetails ? (
          <AdditionalInfo contentContainer={{
            marginBottom: outsideMargin * 2,
          }} sectionContainerStyle={{ marginBottom: heightPercentage(5) }} dataType={[DataEnum.TextHTML, DataEnum.Banner]}
            sectionTitleStyle={styles.sectionTitleStyle}
          />
        ) : (
          <AdditionalInfo contentContainer={{
            marginBottom: outsideMargin * 2,
          }} sectionContainerStyle={styles.sectionContainerStyle} useStraightSliderBanner={true} dataType={[DataEnum.Partner]}
            sectionTitleStyle={styles.sectionTitleStyle
            }
          />
        )}

        {isLoading ? <ActivityIndicator size="large" /> : null}
      </View>
    </MainLayout>
  );
};

const createStyles = (theme?: any) =>
  StyleSheet.create({
    mainContainer: {
      alignItems: 'center',
      marginTop: heightPercentage(8), // Adjusted for header size
    },
    container: {},
    scrollContainer: {
      flexGrow: 1,
      paddingBottom: 20,
    },
    TopTabsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    bannerContainerStyle: { borderWidth: 1, borderColor: theme.primary },
    sectionContainerStyle: {
      // marginBottom: heightPercentage(5),
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    }, sectionTitleStyle: { alignSelf: 'center' },
  });

export default EventDetailsScreen;
