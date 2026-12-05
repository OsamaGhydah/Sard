import React from 'react';
import {View, Text, Image} from 'react-native';
import {AutoResizingWebView} from '@/shared/components/AutoResizingWebView/AutoResizingWebView';
import {styles} from '@/features/events/components/AdditionalInfo/AdditionalInfo.styles';
import {CustomFlatList, Loader, NoData} from '@/shared/ui';
import {BaseUrlSecondary} from '@/shared/config/env';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {Colors} from '@/shared/theme/colors';
import { AdditionalInfoDataEnum, AdditionalInfoPropsType } from '@/features/events/components/AdditionalInfo/AdditionalInfoInterFace';
import { useAdditionalInfo } from '@/features/events/components/AdditionalInfo/AdditionalInfoHook';
import StraightSliderBanner from '@/shared/components/StraightSliderBanner/StraightSliderBanner';


const AdditionalInfo = (props: AdditionalInfoPropsType) => {
  const {details, isLoading} = useAdditionalInfo(props.dataType);

  return (
    <>
      {!isLoading ? (
        <View
          style={[
            styles.container,
            styles.contentContainer,
            props.contentContainer,
          ]}>
          {details?.length ? (
            details.map(event => {
              if (
                event?.additionalInfoDetailsType === AdditionalInfoDataEnum.Banner ||
                event?.additionalInfoDetailsType === AdditionalInfoDataEnum.Partner
              ) {
                return (
                  <View
                    key={event.id}
                    style={[
                      styles.sectionContainer,
                      props.sectionContainerStyle,
                    ]}>
                    <Text
                      style={[styles.sectionTitle, props.sectionTitleStyle]}>
                      {event.sectionTitle}
                    </Text>

                    {props.useStraightSliderBanner ? (
                      <View style={[styles.sectionContainer]}>
                        <StraightSliderBanner
                          Colors={Colors}
                          height={heightPercentage(20)}
                          HomeBanner={event.additionalInfoBanner}
                        />
                      </View>
                    ) : (
                      <CustomFlatList
                        data={event.additionalInfoBanner}
                        horizontal
                        keyExtractor={(_, index) => index.toString()}
                        renderItem={({item}: any) => (
                          <View style={styles.imageContainer}>
                            <Image
                              source={{uri: BaseUrlSecondary + item.publicUrl}}
                              style={[
                                styles.bannerImage,
                                event.additionalInfoBanner.length === 1
                                  ? {width: widthPercentage(70)}
                                  : {},
                              ]}
                            />
                          </View>
                        )}
                        ItemSeparatorComponent={() => <View style={{width: 10}} />}
                        showsHorizontalScrollIndicator={false}
                      />
                    )}
                  </View>
                );
              } else {
                return (
                  <View
                    key={event.id}
                    style={[
                      styles.sectionContainer,
                      props.sectionContainerStyle,
                    ]}>
                    {event?.sectionTitle && (
                      <Text style={styles.sectionTitle}>{event.sectionTitle}</Text>
                    )}
                    <View style={styles.detailSection}>
                      <AutoResizingWebView htmlContent={event.sectionBody} />
                    </View>
                  </View>
                );
              }
            })
          ) : (
            <NoData isFetchingData={isLoading} dataCount={details?.length} />
          )}
        </View>
      ) : (
        <View style={styles.container}>
          {!props.hideLoader && (
            <Loader height={heightPercentage(60)} color="white" loading={isLoading} />
          )}
        </View>
      )}
    </>
  );
};

export default AdditionalInfo;
