import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {View, FlatList, Image, Text, ActivityIndicator} from 'react-native';
import {
  heightPercentage,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import ChatIcon from '@/assets/SVGs/ChatIcon';
import {
  CustomColumnView,
  CustomRowView,
  CustomText,
  IconButton,
  NoData,
  SearchInput,
} from '@/shared/ui';
import {useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {createStyles} from '@/features/events/components/EventAttendees/EventAttendees.styles';
import {useNavigation} from '@react-navigation/native';
import {getAllAttendees} from '@/shared/api/apiInvokerController';
import {Routes} from '@/shared/navigation/routes';
import { requestAndConfirmFriendship } from '@/features/chat';
import CircleInfoIcon from '@/assets/SVGs/CircleInfoIcon';
import XIcon from '@/assets/SVGs/XIcon';
import useRTLDirection from '@/shared/hooks/useRTL';
import FilterIcon from '@/assets/SVGs/FilterIcon';
import {BaseUrlSecondary} from '@/shared/config/env';
import useSelectedLanguage from '@/shared/hooks/useLanguage';
import {translateKey} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import FilterPopUp from '@/features/events/components/FilterPopUp/FilterPopUp';
import { devLog } from '@/shared/utils/logger';

export type PropsType = {
  refreshing?: any;
};

const EventAttendees = (props: PropsType) => {
  //
  // Fallback: if no avatar, show user initials
  const getInitials = (fullName: string) => {
    if (!fullName) return '';
    const names = fullName.trim().split(' ');
    const initials =
      names[0][0] + (names.length > 1 ? names[names.length - 1][0] : '');
    return initials.toUpperCase();
  };

  const renderAvatarOrInitials = (item: any) => {
    const userImage = item.thumbnailUrl;
    const userName = item.fullName;

    if (userImage) {
      return (
        <Image
          source={{uri: BaseUrlSecondary + userImage}}
          style={styles.avatar}
        />
      );
    } else {
      const initials = getInitials(userName);
      return (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      );
    }
  };

  //

  const [attendees, setAttendees] = useState<any>([]);
  const [userId, setUserId] = useState<any>(null);
  const [loading, setLoading] = useState<any>(null);
  const [showSaerchPopUp, setShowSaerchPopUp] = useState<boolean>(false);
  const [country, setCountry] = useState(null);
  const [companie, setCompanie] = useState(null);
  const [companyName, setCompanyName] = useState<any>('');

  const enableChat: any = useSelector(
    (state: SystemReducerStatesType) => state.Events.enableChat,
  );

  const isLoading: any = useSelector(
    (state: SystemReducerStatesType) => state.Events.isloading,
  );
  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  const layoutDirection = useRTLDirection();

  const navigation: any = useNavigation();

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );

  const isRTLStore: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.isRTL,
  );

  const UserInfo: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const isLoggedIn = !isGuestUser;

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  // Use Callback ..
  const addToFrindListAndNavigate = async (item: any) => {
    // Add
    const addUserRes = await requestAndConfirmFriendship(item?.encryptedUserId);

    navigation.navigate(Routes.Chat, {
      user: {...item, avatar: item?.thumbnailUrl ? BaseUrlSecondary + item?.thumbnailUrl : ""},
    });
  };

  function showInfoFunction(item: any) {
    if (item.userId === userId) {
      setUserId(null);
    } else {
      setUserId(item.userId);
    }
  }

  const renderItem = ({item}: any) => {
    return (
      <>
        <View
          style={
            item.userId === userId
              ? styles.openInfoContainer
              : styles.infoContainer
          }>
          <CustomRowView style={styles.rowContainer}>
            {/* Attendee Image */}
            {/* <CustomImage
          source={{uri: item.img || speakerImgPlaceHolder}}
          style={styles.attendeeImage}
        /> */}
            <View style={styles.imageContainer}>
              {renderAvatarOrInitials(item)}
            </View>

            {/* Attendee Name */}
            {/* <CustomRowView
              style={[
                styles.nameContainer,
                {flexWrap: 'wrap', width: '60%', alignItems: 'center'},
              ]}
              isRTL={isRTLStore}>
              <CustomText style={styles.attendeeName} capitalizeText={true}>
                {item?.fullName}
              </CustomText>

              <CustomText style={styles.separatorText}>{' | '}</CustomText>

              <CustomText style={styles.descriptionText}>
                {item.companyName ? item.companyName : '-'}
              </CustomText>
            </CustomRowView> */}

            {/* <CustomText
              style={[
                // {textAlign: isRTLStore ? 'right' : 'left'},
                {flexWrap: 'wrap', width: '60%' , flexDirection:'row-reverse' },
              ]}
              numberOfLines={2}
              ellipsizeMode="tail">
              {layoutDirection ? (
                <>
                    <CustomText style={[styles.attendeeName]}>
                      {item?.fullName}
                    </CustomText>
                    <CustomText style={styles.separatorText}>
                      {' | '}
                    </CustomText>
                    <CustomText style={styles.descriptionText}>
                      {item.companyName ? item.companyName : '-'}
                    </CustomText>
                  
                </>
              ) : (
                <>
                  <CustomText style={styles.attendeeName}>
                    {item?.fullName}
                  </CustomText>
                  <CustomText style={styles.separatorText}>{' | '}</CustomText>

                  <CustomText style={styles.descriptionText}>
                    {item.companyName ? item.companyName : '-'}
                  </CustomText>
                </>
              )}
            </CustomText> */}

            {/* <CustomRowView
              style={[
                styles.nameContainerRow,
                {flexDirection: layoutDirection ? 'row-reverse' : 'row'},
              ]}
              isRTL={layoutDirection}>
              <CustomText
                style={[
                  styles.nameText,
                  {
                    textAlign: layoutDirection ? 'right' : 'left',
                    writingDirection: layoutDirection ? 'rtl' : 'ltr',
                  },
                ]}
                numberOfLines={2}
                ellipsizeMode="tail">
                {layoutDirection
                  ? `${item.fullName} | ${item.companyName || '-'} `
                  : `${item.fullName} | ${item.companyName || '-'}`}
              </CustomText>
            </CustomRowView> */}

            <CustomRowView
              style={[
                styles.nameContainerRow,
                {flexDirection: layoutDirection ? 'row-reverse' : 'row'},
              ]}
              isRTL={isRTLStore}>
              <CustomText
                style={[
                  styles.attendeeName,
                  {
                    textAlign: layoutDirection ? 'right' : 'left',
                    writingDirection: layoutDirection ? 'rtl' : 'ltr',
                  },
                ]}
                numberOfLines={2}
                ellipsizeMode="tail">
                {layoutDirection ? (
                  <>
                    <CustomText style={styles.attendeeName}>
                      {item.fullName}
                    </CustomText>
                    <CustomText style={styles.separatorText}> | </CustomText>
                    <CustomText style={styles.companyNameText}>
                      {item.companyName || '-'}
                    </CustomText>
                  </>
                ) : (
                  <>
                    <CustomText style={styles.attendeeName}>
                      {item.fullName}
                    </CustomText>
                    <CustomText style={styles.separatorText}> | </CustomText>
                    <CustomText style={styles.companyNameText}>
                      {item.companyName || '-'}
                    </CustomText>
                  </>
                )}
              </CustomText>
            </CustomRowView>

            {/* Chat Button */}
            <View style={[styles.chatButtonContainer]}>
              {enableChat && isLoggedIn ? (
                <IconButton
                  style={styles.chatButton}
                  onPress={() => {
                    addToFrindListAndNavigate(item);
                  }}
                  name={
                    <CustomColumnView isRTL={!isRTLStore}>
                      <CustomRowView>
                        {/* <CustomText style={styles.chatText}>Chat</CustomText> */}
                        <ChatIcon
                          style={{marginHorizontal: 4}}
                          size={wp(4.5)}
                          color={Colors.primary}
                        />
                      </CustomRowView>
                    </CustomColumnView>
                  }
                />
              ) : (
                ''
              )}
            </View>

            {/* X Button */}
            <View style={[styles.chatButtonContainer]}>
              <IconButton
                style={styles.infoButton}
                onPress={() => {
                  showInfoFunction(item);
                }}
                name={
                  <CustomColumnView isRTL={!isRTLStore}>
                    <CustomRowView>
                      {item.userId !== userId ? (
                        <CircleInfoIcon
                          style={{marginHorizontal: 4}}
                          size={wp(4.7)}
                          color={Colors.primary}
                        />
                      ) : (
                        <XIcon
                          style={{marginHorizontal: 4}}
                          size={wp(4.5)}
                          color={Colors.primary}
                        />
                      )}
                    </CustomRowView>
                  </CustomColumnView>
                }
              />
            </View>
          </CustomRowView>

          <CustomColumnView
            isRTL={!layoutDirection}
            style={styles.downNameContainer}>
            {item.userId === userId && (
              <CustomColumnView style={styles.userInfoContainer}>
                {/* {item.email && (
                  <CustomRowView>
                    <CustomText style={styles.descriptionText}>
                 
                      {item.email}
                    </CustomText>
                  </CustomRowView>
                )} */}

                {/* Country & JobDesc & Email*/}
                {/* {(item.countryName || item.jobDescription || item.email) && (
                  <CustomRowView
                    style={[
                      styles.nameContainerRow,
                      {flexDirection: layoutDirection ? 'row-reverse' : 'row'},
                    ]}
                    isRTL={isRTLStore}>
                    {item.countryName && (
                      <CustomText style={styles.descriptionText}>
                        {item.countryName}
                      </CustomText>
                    )}
                    {item.countryName && item.jobDescription && (
                      <CustomText style={styles.separatorText}> | </CustomText>
                    )}
                    {item.jobDescription && (
                      <CustomText style={styles.descriptionText}>
                        {item.jobDescription}
                      </CustomText>
                    )}


                  </CustomRowView>
                )} */}
                {/* Country & JobDesc & Email */}
                {(item.country || item.jobDescription || item.email) && (
                  <CustomColumnView style={styles.secondLineRow}>
                    <CustomText
                      style={[
                        styles.descriptionText,
                        {
                          textAlign: layoutDirection ? 'right' : 'left',
                          writingDirection: layoutDirection ? 'rtl' : 'ltr',
                        },
                      ]}
                      numberOfLines={0}>
                      {[item.country, item.jobDescription, item.email]
                        .filter(Boolean)
                        .join(' | ')}
                    </CustomText>
                  </CustomColumnView>
                )}
              </CustomColumnView>
            )}
          </CustomColumnView>
        </View>
      </>
    );
  };

  const debounce = (func: any, delay: any) => {
    let timeoutId: any;

    return (...args: any) => {
      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  const [searchTerm, setSearchTerm] = useState('');

  const fetchSearchResults = async (term: any) => {
    try {
      // Perform an API request based on the search term
      // const response = await fetch(`YOUR_API_ENDPOINT?q=${term}`);
      const res: any = await getAllAttendees(1, {
        pageSize: 10,
        pageNumber: 0,
        companyName: companyName,
        countryId: country,
        attendeeName: term,
      });

      const data = await res.data;
      setAttendees(data);
      setData(data);
      setHasMore(data.length > 0);
    } catch (error) {
      devLog('Error fetching data:', error);
      // Handle the error, e.g., show an error message to the user
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = debounce(fetchSearchResults, 500);

  const handleSearch = (text: any) => {
    setPage(0);
    setSearchTerm(text);
    setLoading(true);
    debouncedSearch(text);
  };

  function saerchPopUpFunction() {
    setShowSaerchPopUp(true);
  }

  const [data, setData] = useState<any>([]);
  const [page, setPage] = useState(0); // for pagination
  const [hasMore, setHasMore] = useState(true); // to track if more data exists

  const fetchData = async (pageNumber = 0, isRefresh = false) => {
    if (loading || (pageNumber !== 0 && !hasMore)) return;

    setLoading(true);

    try {
      const res: any = await getAllAttendees(1, {
        pageSize: 10,
        pageNumber: pageNumber,
        companyName: companyName,
        countryId: country,
        attendeeName: searchTerm,
      });
      let filterRes = res.data.filter(
        (e: any) => UserInfo.userId.toString() !== e.userId.toString(),
      );
      setAttendees((prev: any) => [...prev, ...filterRes]);

      setData((prev: any) => [...prev, ...filterRes]);

      setHasMore(filterRes.length > 0);
      setPage(pageNumber);
    } catch (error) {
      devLog(error);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData(0);
  }, []);

  useEffect(() => {
    if (!props.refreshing) {
      fetchSearchResults(searchTerm);
      setPage(0);
    }
  }, [companie, country, props.refreshing]);

  useEffect(() => {
    flatListRef.current?.scrollToOffset({offset: 0, animated: true});
  }, [companie, country, props.refreshing, searchTerm]);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchData(page + 1);
    }
  };

  const renderFooter = () => {
    if (!loading || props.refreshing) return null;
    return <ActivityIndicator style={{margin: heightPercentage(1)}} />;
  };

  const SelectedLanguage: any = useSelectedLanguage();

  const [langKey, setLangKey] = useState(0);

  useLayoutEffect(() => {
    setLangKey(prev => prev + 1); // Re-render form on language change
  }, [SelectedLanguage]);

  const flatListRef = useRef<FlatList>(null);

  return (
    <View style={styles.container}>
      <CustomRowView style={styles.cardViwe}>
        <View style={styles.SearchInputStyle}>
          <SearchInput
            key={langKey}
            placeholder={translateKey('Search for attendee')}
            mode="input"
            searchSectionStyle={styles.searchSectionStyle}
            iconContainerStyle={styles.iconContainerStyle}
            onChangeText={handleSearch}
            value={searchTerm}
          />
        </View>

        <IconButton
          style={styles.chatButton}
          onPress={() => {
            saerchPopUpFunction();
          }}
          name={
            <CustomColumnView isRTL={!isRTLStore}>
              <CustomRowView>
                {/* <CustomText style={styles.chatText}>Chat</CustomText> */}
                <FilterIcon
                  style={{marginHorizontal: 4}}
                  size={wp(4.5)}
                  color={
                    companie || country ? Colors.primary : Colors.secondary
                  }
                />
              </CustomRowView>
            </CustomColumnView>
          }
        />
      </CustomRowView>

      {attendees.length ? (
        <>
          <FlatList
            ref={flatListRef}
            style={{height: heightPercentage(45)}}
            extraData={userId}
            data={data}
            renderItem={renderItem}
            keyExtractor={(item: any, i: number) => item.userId?.toString() + i}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
            scrollEnabled={true}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
            // refreshControl={
            //   <RefreshControl
            //     refreshing={refreshing}
            //     onRefresh={handleRefresh}
            //   />}
          />
        </>
      ) : (
        <NoData
          isFetchingData={isLoading || loading}
          dataCount={attendees?.length}
        />
      )}

      <FilterPopUp
        setShowSaerchPopUp={setShowSaerchPopUp}
        showSaerchPopUp={showSaerchPopUp}
        setCountry={setCountry}
        setCompanie={setCompanie}
        setCompanyName={setCompanyName}
        country={country}
        companie={companie}
        companyName={companyName}
      />
      {/* <Loader height={heightPercentage(65)} color="white" loading={isLoading || loading || true} /> */}
    </View>
  );
};

export default EventAttendees;
