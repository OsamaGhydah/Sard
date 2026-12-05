import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Card, CustomImage, CustomRowView, CustomText} from '@/shared/ui';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {View, ScrollView, TouchableOpacity} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {createStyles} from '@/features/events/components/CategoriesCollapsibleTab/CategoriesCollapsibleTab.styles';
import {CollapsibleTab} from '@/shared/forms/components/CollapsibleTab/CollapsibleTab';
import {getEventOccurrenceDaysAgenda} from '@/features/events/store/EventsActions';
import ClockIcon from '@/assets/SVGs/ClockIcon';
import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import {BaseUrlSecondary} from '@/shared/config/env';
import { isDefaultDate, getTimeWithoutSeconds } from '@/shared/utils/helpers';
import CalendarDaysIcon from '@/assets/SVGs/CalendarDaysIcon';
import useRTLDirection from '@/shared/hooks/useRTL';
import {marginFor} from '@/shared/utils/direction';
import TopTabs from '@/shared/components/TopTabs/TopTabs';
import SurveyModal from '@/shared/components/SurveyModal/SurveyModal';
import { devLog } from '@/shared/utils/logger';

interface CollapsibleTabProps {
  defaultState?: 'Opend' | 'Closed' | null;
  hideBorder?: boolean;
}

interface CollapsibleTabProps {
  categorie: any;
  onPress?: any;
  categoryId: any;
  collapsedId: any;
  setCollapsedId: any;
}

/**
 * MAKE IT IN SEPARATE FILE
 */
export const CategoriesCollapsibleTab: React.FC<CollapsibleTabProps> = ({
  categorie,
  categoryId,
  collapsedId,
  setCollapsedId,
}) => {
  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );
  const isLoggedIn = !isGuestUser;

  const dispatch = useDispatch();
  const layoutDirection = useRTLDirection();

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );
  const styles = createStyles(Colors);
  const eventDetails: any = useSelector(
    (state: SystemReducerStatesType) => state.Events.eventDetails,
  );

  const eventOccurrenceDaysAgenda: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Events.eventOccurrenceDaysAgenda,
  );

  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({y: 0, animated: true});
  }, [eventOccurrenceDaysAgenda]);

  function renderItemAgenda() {
    return eventOccurrenceDaysAgenda?.map((e: any, index) => {
      devLog(e, 'E....____________');

      // Date Check to show survey btn .
      let shouldShowButton = false;

      if (e?.to && e.survey) {
        const now = new Date();
        const targetDate = new Date(e.to);

        shouldShowButton = now >= targetDate;

        devLog('Now:', now);
        devLog('Target Date:', targetDate);
      }

      const idDefault = isDefaultDate(e?.to);
      return (
        <View style={styles.mainCardContainer} key={String(index)}>
          <View style={styles.topCardContainer}>
            <CustomRowView
              style={[styles.timeContainer, {justifyContent: 'space-between'}]}>
              <CustomRowView>
                <View style={styles.clokIconContainer}>
                  <ClockIcon size={16} color={Colors?.white} />
                </View>

                <CustomText style={styles.textTimeStyle}>
                  {/* {getTimeWithoutSeconds(e?.from)}
                  {!idDefault ? ` - ${getTimeWithoutSeconds(e?.to)}` : ''} */}
                  {layoutDirection ? (
                    <>
                      {!idDefault ? `${getTimeWithoutSeconds(e?.to)} - ` : ''}
                      {getTimeWithoutSeconds(e?.from)}
                    </>
                  ) : (
                    <>
                      {getTimeWithoutSeconds(e?.from)}
                      {!idDefault ? ` - ${getTimeWithoutSeconds(e?.to)}` : ''}
                    </>
                  )}
                </CustomText>
              </CustomRowView>
              {isLoggedIn && (
                <CustomRowView style={[styles.inlineButtons]}>
                  {e?.votings?.length > 0 && (
                    <TouchableOpacity
                      style={[
                        styles.inlineButton,
                        marginFor('left', widthPercentage(1), layoutDirection),
                      ]}
                      onPress={() => {
                        // setFormId(e.votings[0]?.formId);
                        setSurveyType('voting');
                        setSurveyOptions(e?.votings);
                        setIsOpen(true);
                      }}>
                      <TranslatedText style={styles.inlineButtonText}>
                        Vote
                      </TranslatedText>
                    </TouchableOpacity>
                  )}
                  {/* e?.survey &&  */}
                  {shouldShowButton && (
                    <TouchableOpacity
                      style={[
                        styles.inlineButton,
                        marginFor('left', widthPercentage(1), layoutDirection),
                      ]}
                      onPress={() => {
                        devLog(e?.survey, 'Survey.');

                        setFormId(e.survey?.id);
                        setIsOpen(true);
                        setSurveyOptions([]);
                        setSurveyType('survey');
                      }}>
                      <TranslatedText style={styles.inlineButtonText}>
                        Survey
                      </TranslatedText>
                    </TouchableOpacity>
                  )}
                </CustomRowView>
              )}
            </CustomRowView>
          </View>

          <View style={styles.bottomCardContainer}>
            <CustomText style={styles.dayTitle}>
              {e?.agendaDetails?.[0]?.title}
            </CustomText>

            {e?.agendaDetails?.[0]?.description?.length > 0 && (
              <CustomText style={styles.dayDescription}>
                {e?.agendaDetails?.[0]?.description}
              </CustomText>
            )}

            {e?.headOfSession?.length > 0 && (
              <View style={styles.headOfSessionsMainContainer}>
                <TranslatedText style={styles.daySpeakersTitle}>
                  Head of Sessions
                </TranslatedText>

                <CustomRowView style={styles.speakersContainer}>
                  {e?.headOfSession?.map((item: any, index: any) => (
                    <View
                      style={[
                        styles.speakerCard,
                        index === e?.headOfSession?.length - 1 &&
                          styles.borderBottomLess,
                      ]}
                      key={'headOfSession' + index}>
                      <CustomRowView>
                        <View style={styles.rightSection}>
                          <View style={styles.imageContainer}>
                            <CustomImage
                              source={{
                                uri: item?.thumbnailUrl
                                  ? BaseUrlSecondary + item.thumbnailUrl
                                  : BaseUrlSecondary +
                                    'Resources/2/149071.webp',
                              }}
                              style={styles.daySpeakerImage}
                            />
                            {item?.companyLogo ? (
                              <CustomImage
                                source={{
                                  uri: item?.companyLogo
                                    ? item.companyLogo.startsWith('data:image/')
                                      ? item.companyLogo // Already a full Base64 string with the prefix
                                      : `data:image/png;base64,${item.companyLogo}` // Prepend prefix if missing
                                    : BaseUrlSecondary +
                                      'Resources/2/149071.webp', // Fallback image URL if not provided
                                }}
                                style={styles.companyImage}
                              />
                            ) : null
                            // <View style={styles.companyImage}>
                            //   <ImageIcon
                            //     color={Colors?.black}
                            //     size={widthPercentage(4)}
                            //   />
                            // </View>
                            }
                          </View>
                        </View>
                        <View style={styles.leftSection}>
                          <View style={styles.textContainer}>
                            <CustomText style={styles.daySpeakerName}>
                              {item.fullName}
                            </CustomText>

                            {item.shortDescription && (
                              <CustomText style={styles.daySpeakerCompanyName}>
                                {item.shortDescription}
                              </CustomText>
                            )}

                            {item.companyName && (
                              <CustomText style={styles.daySpeakerCompanyName}>
                                {item.companyName}
                              </CustomText>
                            )}
                          </View>
                        </View>
                      </CustomRowView>
                    </View>
                  ))}
                </CustomRowView>
              </View>
            )}
            {e?.mainSpeakers?.length > 0 && (
              <View style={styles.speakersMainContainer}>
                <TranslatedText style={styles.daySpeakersTitle}>
                  Speakers
                </TranslatedText>

                <CustomRowView style={styles.speakersContainer}>
                  {e?.mainSpeakers?.map((item: any, index: any) => (
                    <View
                      style={[
                        styles.speakerCard,
                        index === e?.mainSpeakers?.length - 1 &&
                          styles.borderBottomLess,
                      ]}
                      key={'mainSpeaker' + index}>
                      <CustomRowView>
                        <View style={styles.rightSection}>
                          <View style={styles.imageContainer}>
                            <CustomImage
                              source={{
                                uri: item?.thumbnailUrl
                                  ? BaseUrlSecondary + item.thumbnailUrl
                                  : BaseUrlSecondary +
                                    'Resources/2/149071.webp',
                              }}
                              style={styles.daySpeakerImage}
                            />
                            {item?.companyLogo ? (
                              <CustomImage
                                source={{
                                  uri: item?.companyLogo
                                    ? item.companyLogo.startsWith('data:image/')
                                      ? item.companyLogo // Already a full Base64 string with the prefix
                                      : `data:image/png;base64,${item.companyLogo}` // Prepend prefix if missing
                                    : BaseUrlSecondary +
                                      'Resources/2/149071.webp', // Fallback image URL if not provided
                                }}
                                style={styles.companyImage}
                              />
                            ) : (
                              null
                              // <View style={styles.companyImage}>
                              //   <ImageIcon
                              //     color={Colors?.black}
                              //     size={widthPercentage(4)}
                              //   />
                              // </View>
                            )}
                          </View>
                        </View>
                        <View style={styles.leftSection}>
                          <View style={styles.textContainer}>
                            <CustomText style={styles.daySpeakerName}>
                              {item.fullName}
                            </CustomText>
                            <CustomText style={styles.daySpeakerCompanyName}>
                              {item.companyName}
                            </CustomText>
                          </View>
                        </View>
                      </CustomRowView>
                    </View>
                  ))}
                </CustomRowView>
              </View>
            )}
          </View>
        </View>
      );
    });
  }

  function onPressDayFunction(item: any) {
    setCurrentTabValue(item);
    dispatch(
      getEventOccurrenceDaysAgenda({
        eventOccurrenceDayId: item?.eventOccurrenceDayId,
        eventOccurrenceId: item?.eventOccurrenceId,
        categoryId: categoryId,
      }),
    );
  }

  function name(item: any) {
    dispatch(
      getEventOccurrenceDaysAgenda({
        eventOccurrenceDayId:
          eventDetails?.eventOccurrence?.eventOccurrenceDays[0]
            ?.eventOccurrenceDayId,
        eventOccurrenceId:
          eventDetails?.eventOccurrence?.eventOccurrenceDays[0]
            ?.eventOccurrenceId,
        categoryId: item.id,
      }),
    );
  }

  const [dafaultTab, setDafaultTab] = useState<any>(0);
  const [currentTab, setCurrentTab] = useState<any>(dafaultTab);
  const [currentTabValue, setCurrentTabValue] = useState<any>();
  const [pageTabs, setPageTabs] = useState<any>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [formId, setFormId] = useState(0);
  const [surveyOptions, setSurveyOptions] = useState([]);
  const [surveyType, setSurveyType] = useState<'survey' | 'voting'>('survey');

  const onTabChange = (tab: any) => {
    setCurrentTabValue(tab?.value);
    setCurrentTab(tab?.tabName);
    onPressDayFunction(tab?.value);
  };

  function dateFunction(dateString: any) {
    const date = new Date(dateString);

    // Get day name (e.g., Wednesday)
    const dayName = date.toLocaleDateString('en-US', {weekday: 'long'});

    // Get month name (e.g., May)
    const monthName = date.toLocaleDateString('en-US', {month: 'long'});

    // Get day number (e.g., 14)
    const dayNumber = date.getDate();

    return `${dayName.slice(0, 3)}, ${dayNumber}${monthName}`;
  }

  function dateArabicFunction(dateString: any) {
    const date = new Date(dateString);

    // Get day name (e.g., Wednesday)
    const dayName = date.toLocaleDateString('ar', {weekday: 'long'});

    // Get month name (e.g., May)
    const monthName = date.toLocaleDateString('ar', {month: 'long'});

    // Get day number (e.g., 14)
    const dayNumber = date.getDate();

    return `${dayName}, ${dayNumber}${monthName}`;
  }

  useMemo(() => {
    let Days: any[] = [];
    eventDetails?.eventOccurrence?.eventOccurrenceDays?.forEach(
      (e: any, i: number) => {
        if (i === 0) {
          setCurrentTabValue(e);
          setDafaultTab(i);
        }
        Days.unshift({
          tabName: i,
          tabLabel: layoutDirection
            ? dateArabicFunction(e.date)
            : dateFunction(e.date),
          tabIcon: CalendarDaysIcon,
          value: e,
        });
      },
    );
    setPageTabs(Days);
  }, [eventDetails]);

  return (
    <CollapsibleTab
      collapsedId={collapsedId}
      setCollapsedId={setCollapsedId}
      Id={categoryId}
      onPress={() => name(categorie)}
      title={categorie.name}>
      <View style={styles.marginBottom4}>
        <View style={styles.minContainer}>
          <TopTabs
            ActiveColor={Colors?.white}
            inactiveColor={Colors?.white}
            useIconAndText={false}
            tabs={pageTabs}
            defaultTab={dafaultTab}
            onTabChange={onTabChange}
            ActiveTabStyle={[
              styles.ActiveTabStyle,
              !layoutDirection
                ? {marginRight: widthPercentage(1)}
                : {marginLeft: widthPercentage(1)},
            ]}
            inactiveTabStyle={[
              styles.inactiveTabStyle,
              !layoutDirection
                ? {marginRight: widthPercentage(1)}
                : {marginLeft: widthPercentage(1)},
            ]}
            flatListstyle={styles.flatListstyle}
          />
          <Card style={styles.Card}>
            {eventOccurrenceDaysAgenda?.length ? (
              <ScrollView
                ref={scrollRef}
                nestedScrollEnabled={true}
                contentContainerStyle={styles.scrollViewCard}
                showsVerticalScrollIndicator>
                {renderItemAgenda()}
              </ScrollView>
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                }}>
                <ClockIcon
                  size={heightPercentage(7) + widthPercentage(7)}
                  color={Colors?.secondary}
                />
                <TranslatedText style={styles.noData}>No data</TranslatedText>
              </View>
            )}
          </Card>
        </View>
      </View>
      <SurveyModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        formId={formId}
        optionsList={surveyOptions}
        type={surveyType}
      />
    </CollapsibleTab>
  );
};
