import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Linking,
  TouchableOpacity,
  Platform,
  UIManager,
} from 'react-native';
import CalendarDaysIcon from '@/assets/SVGs/CalendarDaysIcon';
import MapLocationDotIcon from '@/assets/SVGs/MapLocationDotIcon';
import {useNavigation} from '@react-navigation/native';
import {Routes} from '@/shared/navigation/routes';
import {
  CustomColumnView,
  CustomFlatList,
  CustomImage,
  CustomRowView,
  CustomText,
  PrimaryButton,
} from '@/shared/ui';
import {
  BaseUrlSecondary,
  ExternalRegisterationLink,
} from '@/shared/config/env';
import {useDispatch, useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {downloadFile, formatDate} from '@/shared/utils/helpers';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import LocationDotIcon from '@/assets/SVGs/LocationDotIcon';
import CustomFileIcon from '@/assets/SVGs/CustomFileIcon';
import AdobeIcon from '@/assets/SVGs/AdobeIcon';
import DownloadIcon from '@/assets/SVGs/DownloadIcon';
import {CollapsibleTab} from '@/shared/forms/components/CollapsibleTab/CollapsibleTab';
import {CategoriesCollapsibleTab} from '@/features/events/components/CategoriesCollapsibleTab/CategoriesCollapsibleTab';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles } from '@/features/events/components/AboutEvent/AboutEvent.styles';
import AdditionalInfo from '@/features/events/components/AdditionalInfo/AdditionalInfo';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export enum DataEnum {
  TextHTML = 1,
  Banner = 2,
  Agenda = 3,
  Partner = 4,
}

const AboutEvent = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();

  const [isOpen, setIsOpen] = useState(false);
  const [collapsedId, setCollapsedId] = useState<any>(null);
  const [showTestAgenda, setShowTestAgenda] = useState<any>(null);
  const isRTL = useRTLDirection();

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );

  // Recalculate styles when theme changes
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const openInBrowser = (url: any) => {
    // if (Platform.OS === 'android') {
    //   Linking.openURL(`${url}`)
    //     .catch(() => Linking.openURL(url));
    // }else if (Platform.OS === 'ios') {
    //   // Open Safari using a custom scheme
    //   const safariURL = `http://${url.replace(/^https?:\/\//, '')}`;
    //   Linking.openURL(safariURL);
    // } else {
    //   // Fallback for other platforms
    //   Linking.openURL(url);
    // }
    Linking.openURL(url);
  };

  function registerEventFunction() {
    if (ExternalRegisterationLink) {
      const url = ExternalRegisterationLink;

      openInBrowser(url);
    } else {
      setIsOpen(() => true);
      navigation.navigate(Routes.EventRegisteration);
    }
  }

  const eventDetails: any = useSelector(
    (state: SystemReducerStatesType) => state.Events.eventDetails,
  );
  const mainSpeakers: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Events.mainSpeakers,
  );
  const eventOccurrenceAttachment: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Events.eventOccurrenceAttachment,
  );

  const categories: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Events.categories,
  );

  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );
  const cultureId: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.cultureId,
  );

  useEffect(() => {
    setCollapsedId(null);
  }, [cultureId]);

  function onClickLocation() {
    //first value for lat the socend for long;
    const url = `https://www.google.com/maps/search/?api=1&query=${eventDetails?.eventOccurrence?.eventLocation?.latitude},${eventDetails?.eventOccurrence?.eventLocation?.longitude}`;

    Linking.openURL(url);
  }

  function renderDocument(params: any) {
    return (
      <CustomColumnView
        style={[
          eventOccurrenceAttachment?.length > 1
            ? styles.documentContainer
            : {width: '100%'},
        ]}>
        <TouchableOpacity
          onPress={() => downloadAttachmentFunction(params)}
          style={[
            eventOccurrenceAttachment?.length > 1
              ? {width: '100%'}
              : styles.documentContainer,
          ]}>
          <CustomColumnView>
            <View style={styles.fileIconContainer}>
              <CustomFileIcon
                style={styles.CustomFileIcon}
                size={widthPercentage(10) + heightPercentage(10)}
                color={Colors?.ternary}
              />
              <AdobeIcon
                style={styles.AdobeIconStyle}
                size={30}
                color={Colors?.primary}
              />
            </View>
          </CustomColumnView>
          <CustomColumnView>
            <CustomRowView style={styles.downloadTextContainer}>
              <DownloadIcon
                style={styles.clokIconContainer}
                size={widthPercentage(1.5) + heightPercentage(1.5)}
                color={Colors?.primary}
              />
              <CustomText style={styles.downloadText}>
                {params.fileName}
              </CustomText>
            </CustomRowView>
          </CustomColumnView>
        </TouchableOpacity>
      </CustomColumnView>
    );
  }

  function downloadAttachmentFunction(params: any) {
    const match = params.publicUrl.match(/\.([a-zA-Z0-9]+)$/);
    match ? match[1] : null;
    const url = `${BaseUrlSecondary}/${params.publicUrl}`;

    downloadFile(
      dispatch,
      'url',
      params.fileName ?? 'Downloaded File',
      match[1],
      url,
    );
  }

  function mainSpeaker() {
    return mainSpeakers?.map((item, index) => (
      <View
        style={[
          styles.speakerCard,
          index === mainSpeakers.length - 1 && styles.borderBottomLess,
        ]}
        key={'mainSpeaker' + index}>
        <CustomRowView>
          <View style={styles.rightSection}>
            <View style={styles.imageContainer}>
              <CustomImage
                source={{
                  uri: item?.thumbnailUrl
                    ? BaseUrlSecondary + item.thumbnailUrl
                    : BaseUrlSecondary + 'Resources/2/149071.webp',
                }}
                style={styles.speakerImage}
              />
              {item?.companyLogo ? (
                <CustomImage
                  source={{
                    uri: item?.companyLogo
                      ? item.companyLogo.startsWith('data:image/')
                        ? item.companyLogo // Already a full Base64 string with the prefix
                        : `data:image/png;base64,${item.companyLogo}` // Prepend prefix if missing
                      : BaseUrlSecondary + 'Resources/2/149071.webp', // Fallback image URL if not provided
                  }}
                  style={styles.companyImage}
                />
              ) : null
              // <View style={styles.companyImage}>
              //   <ImageIcon color={Colors?.black} size={widthPercentage(7)} />
              // </View>
              }
            </View>
          </View>
          {/* <View style={styles.leftSection}>
            <CustomText style={styles.speakerName}>{item.fullName}</CustomText>
            {(item.shortDescription || item.companyName) && (
  <CustomRowView
    style={{ flexWrap: 'wrap', marginTop: insideMargin }}
    isRTL={isRTL}>
    {item.shortDescription && (
      <CustomText style={styles.speakerDescription}>
        {item.shortDescription}
      </CustomText>
    )}
    {item.shortDescription && item.companyName && (
      <CustomText style={styles.speakerDescription}> | </CustomText>
    )}
    {item.companyName && (
      <CustomText style={styles.speakerDescription}>
        {item.companyName}
      </CustomText>
    )}
  </CustomRowView>
)}

          </View> */}

          {/* <View style={styles.leftSection}>
            <CustomRowView style={{flexWrap: 'wrap'}} isRTL={isRTL}>
              <CustomText style={styles.speakerName}>
                {item.fullName}
              </CustomText>

              {item.shortDescription && (
                <>
                  <CustomText style={styles.speakerDescription}> | </CustomText>
                  <CustomText style={styles.speakerDescription}>
                    {item.shortDescription}
                  </CustomText>
                </>
              )}

              {item.companyName && (
                <>
                  <CustomText style={styles.speakerDescription}> | </CustomText>
                  <CustomText style={styles.speakerDescription}>
                    {item.companyName}
                  </CustomText>
                </>
              )}
            </CustomRowView>
          </View> */}

          <View style={styles.leftSection}>
            <CustomText style={styles.speakerDescription} numberOfLines={0}>
              <CustomText style={styles.speakerName}>
                {item.fullName}
              </CustomText>
              {item.shortDescription ? ` | ${item.shortDescription}` : ''}
              {item.companyName ? ` | ${item.companyName}` : ''}
            </CustomText>
          </View>
        </CustomRowView>
      </View>
    ));
  }

  function categoriesFunction() {
    return categories.map((e: any, index: any) => {
      return (
        <CategoriesCollapsibleTab
          key={String(index)}
          collapsedId={collapsedId}
          setCollapsedId={setCollapsedId}
          categoryId={e.id}
          categorie={e}
        />
      );
    });
  }

  return (
    <View style={styles.container}>
      <CollapsibleTab
        Id={1}
        collapsedId={collapsedId}
        setCollapsedId={setCollapsedId}
        hideBorder={true}
        title="About the Event"
        useTranslatedTitle={true}>
        {/* About Text */}
        <CustomText style={styles.aboutText}>
          {eventDetails?.eventDescription}
        </CustomText>

        {/* Venue and Date */}
        <View style={styles.detailsContainer}>
          <CustomRowView style={styles.detailRow}>
            <MapLocationDotIcon size={16} color={Colors?.primary} />
            <CustomText style={styles.detailText}>
              {eventDetails?.eventOccurrence?.eventLocation?.name}
            </CustomText>
          </CustomRowView>
          <CustomRowView style={styles.detailRow}>
            <CalendarDaysIcon size={16} color={Colors?.primary} />
            <CustomText style={styles.detailText}>
              {isRTL ? (
                <>
                  {formatDate(
                    eventDetails?.eventOccurrence?.endRegistrationDate,
                  )}{' '}
                  -{' '}
                  {formatDate(
                    eventDetails?.eventOccurrence?.startRegistrationDate,
                  )}
                </>
              ) : (
                <>
                  {formatDate(
                    eventDetails?.eventOccurrence?.startRegistrationDate,
                  )}{' '}
                  -{' '}
                  {formatDate(
                    eventDetails?.eventOccurrence?.endRegistrationDate,
                  )}
                </>
              )}

              {/* {formatDate(eventDetails?.eventOccurrence?.startRegistrationDate)}{' '}
              - {formatDate(eventDetails?.eventOccurrence?.endRegistrationDate)} */}
            </CustomText>
          </CustomRowView>
        </View>
      </CollapsibleTab>

      {/* <View style={styles.devider} /> */}
      {/* Agenda and Documents Section */}
      {categoriesFunction()}

      {/* <View style={styles.devider} /> */}

      {/* Speakers Section */}
      {/* <CustomRowView>
          <TranslatedText style={styles.sectionTitle}>
            Event's Speakers
          </TranslatedText>
        </CustomRowView> */}

      {mainSpeakers?.length ? (
        <CollapsibleTab
          Id={2}
          collapsedId={collapsedId}
          setCollapsedId={setCollapsedId}
          title="Event Speakers"
          useTranslatedTitle={true}>
          <CustomRowView style={styles.speakersContainer}>
            {mainSpeaker()}
          </CustomRowView>
        </CollapsibleTab>
      ) : null}

      {true ? (
        <CollapsibleTab
          Id={3}
          collapsedId={collapsedId}
          setCollapsedId={setCollapsedId}
          title="transportation"
          useTranslatedTitle={true}>
          <CustomRowView style={styles.speakersContainer}>
            {/* {mainSpeaker()} */}
            <AdditionalInfo hideLoader={true} dataType={[DataEnum.Agenda]} />
          </CustomRowView>
        </CollapsibleTab>
      ) : null}

      {/* Location Section */}
      {/* <CustomRowView>
          <CustomText style={styles.sectionTitle}>Event's Location</CustomText>
        </CustomRowView> */}

      {eventDetails?.eventOccurrence?.eventLocation?.latitude ? (
        <CollapsibleTab
          Id={4}
          collapsedId={collapsedId}
          setCollapsedId={setCollapsedId}
          title="Event's Location"
          useTranslatedTitle={true}>
          <View style={styles.marginBottom4}>
            <TouchableOpacity onPress={onClickLocation}>
              <CustomImage
                source={{
                  uri: `https://maps.locationiq.com/v2/staticmap?key=pk.c5a12d9caade59af36ffc2e6886bbc21&center=${eventDetails?.eventOccurrence?.eventLocation?.latitude},${eventDetails?.eventOccurrence?.eventLocation?.longitude}&zoom=50`,
                }}
                style={styles.locationImage}
              />
              <View style={styles.locationDotIcon}>
                <LocationDotIcon color={'red'} size={heightPercentage(2)} />
              </View>
            </TouchableOpacity>
            <CustomText style={styles.locationText}>
              {eventDetails?.eventOccurrence?.eventLocation?.name},{' '}
              {eventDetails?.eventOccurrence?.eventLocation?.description}
            </CustomText>
          </View>
        </CollapsibleTab>
      ) : null}

      <View style={styles.marginBottom4}>
        {/* <View style={styles.devider} /> */}
        {/* Agenda and Documents Section */}
        {/* <CustomRowView>
            <CustomText style={styles.sectionTitle}>
              Event's Documents
            </CustomText>
          </CustomRowView> */}

        {eventOccurrenceAttachment?.length ? (
          <CollapsibleTab
            Id={5}
            collapsedId={collapsedId}
            setCollapsedId={setCollapsedId}
            title="Events Documents"
            useTranslatedTitle={true}>
            <CustomFlatList
              numColumns={2}
              horizontal={false}
              data={eventOccurrenceAttachment}
              renderItem={item => renderDocument(item.item)}
              keyExtractor={(item: any) => item.id}
              showsHorizontalScrollIndicator={false}
              style={{maxHeight: heightPercentage(40)}}
            />
          </CollapsibleTab>
        ) : null}
      </View>
      {isGuestUser ? (
        <View style={[styles.marginBottom4]}>
          {/* <View style={styles.devider} /> */}

          <View style={[styles.btnContainer]}>
            {/* Register Button */}

            <PrimaryButton
              style={styles.registerButton}
              onPress={registerEventFunction}
              name={'Register'}
              textStyle={styles.registerButtonText}
            />
          </View>
        </View>
      ) : (
        <></>
      )}
    </View>
  );
};

export default AboutEvent;
