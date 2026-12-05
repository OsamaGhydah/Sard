import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  Animated,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Linking,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useFocusEffect } from '@react-navigation/native';
import { widthPercentage } from '@/shared/utils/dimensions';
import { createStyles } from '@/shared/components/StraightSliderBanner/StraightSliderBanner.styles';
import { Colors } from '@/shared/theme/colors';
import { BaseUrlSecondary } from '@/shared/config/env';
import { CustomColumnView, CustomFlippedView, CustomImage, IconButton } from '@/shared/ui';
import ArrowUpRightFromSquareIcon from '@/assets/SVGs/ArrowUpRightFromSquareIcon';
import useRTLDirection from '@/shared/hooks/useRTL';
import ChevronRight from '@/assets/SVGs/ChevronRight';

export type PropsType = {
  HomeBanner: any[];
  Colors?: any;
  height?: number;
};

export default function StraightSliderBanner(props: PropsType) {
  const [index, setIndex] = useState(0);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const HomeBanner = props.HomeBanner;

  const styles = useMemo(
    () => createStyles(props.Colors ?? Colors, props.height ?? props.height),
    [Colors, props.Colors],
  );

  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<any>(null);
  const ITEM_WIDTH = widthPercentage(80);
  const autoScrollInterval = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-scroll function
  const startAutoScroll = useCallback(() => {
    if (autoScrollInterval.current) {
      clearInterval(autoScrollInterval.current);
    }
    // Only start auto-scroll if HomeBanner has items
    if (!HomeBanner?.length) return;

    autoScrollInterval.current = setInterval(() => {
      setIndex(prevIndex => {
        const nextIndex = (prevIndex + 1) % HomeBanner?.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      });
    }, 5000);
  }, [HomeBanner?.length]);

  // Start auto-scroll on focus
  useFocusEffect(
    useCallback(() => {
      if (!isUserScrolling) {
        startAutoScroll();
      }
      return () => {
        if (autoScrollInterval.current)
          clearInterval(autoScrollInterval.current);
      };
    }, [isUserScrolling, startAutoScroll]),
  );

  // Restart auto-scroll when user stops scrolling
  useEffect(() => {
    if (!isUserScrolling) {
      startAutoScroll();
    }
  }, [isUserScrolling, startAutoScroll]);

  // Manually update index when user scroll ends
  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offsetX / ITEM_WIDTH);
    setIndex(newIndex);
    setIsUserScrolling(false);
  };

  // Stop auto-scroll when user interacts
  const onTouchStart = () => {
    if (autoScrollInterval.current) {
      clearInterval(autoScrollInterval.current);
    }
    setIsUserScrolling(true);
  };

  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_WIDTH,
    offset: ITEM_WIDTH * index,
    index,
  });

  const onScrollToIndexFailed = (error: any) => {
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({ index: error.index, animated: true });
    }, 500);
  };

  function linkFunction(params: any) {
    const url = params.link;
    openInBrowser(url);
  }

  const openInBrowser = (url: any) => {
    Linking.openURL(url);
  };


  function scrollRight() {
    setIsUserScrolling(true);
    setIndex(prevIndex => {
      const nextIndex = (prevIndex + 1) % HomeBanner?.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      return nextIndex;
    });
    setIsUserScrolling(false);

  }


  function scrollLeft() {
    setIsUserScrolling(true);
    setIndex(prevIndex => {
      if (prevIndex > 0) {
        const nextIndex = (prevIndex - 1) % HomeBanner?.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      } else {
        const nextIndex = (prevIndex + HomeBanner?.length-1) % HomeBanner?.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      }
    });
    setIsUserScrolling(false);
  }



  const layoutDirection = useRTLDirection();

  return (
    <View style={styles.SliderContainer}>
      <View style={styles.slider}>
        <FlatList
          ref={flatListRef}
          data={HomeBanner}
          keyExtractor={(item: any, index: number) =>
            item?.id ? item.id.toString() : index.toString()
          }
          renderItem={({ item }) => (
            <View style={styles.imageContainer}>
              <CustomImage
                source={{ uri: BaseUrlSecondary + item.publicUrl }}
                style={[
                  styles.bannerImage,
                ]}
              />



              {item?.link && (
                <View style={styles.linkButtonContainer}>
                  <IconButton
                    style={styles.button}
                    onPress={() => linkFunction(item)}
                    name={
                      <ArrowUpRightFromSquareIcon
                        size={widthPercentage(4.5)}
                        color={Colors.primary}
                      />
                    }/>
                </View>

              )}
            </View>
          )}
          horizontal
          pagingEnabled
          snapToAlignment="center"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={onScrollToIndexFailed}
          onTouchStart={onTouchStart}
          // Optionally, update the Animated value (if used for animations)
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false },
          )}
        />
        {/* {HomeBanner.length > 1 && <Pagination containerSyle={{bottom: heightPercentage(-5),
        }} color={Colors.primary} data={HomeBanner} index={index} />} */}
      </View>
      {HomeBanner.length > 1 && (
        <CustomColumnView style={styles.rightButtonContainer} isRTL={!layoutDirection}>
          <CustomFlippedView isRTL={false}>
            <IconButton
              style={styles.button}
              onPress={scrollRight}
              name={
                <ChevronRight
                  size={widthPercentage(8)}
                  color={Colors.primary}
                />
              }/>
          </CustomFlippedView>
        </CustomColumnView>

      )}




      {HomeBanner.length > 1 && (
        <CustomColumnView style={styles.leftButtonContainer} isRTL={!layoutDirection}>
          <CustomFlippedView isRTL={true}>
            <IconButton
              style={styles.button}
              onPress={scrollLeft}
              name={
                <ChevronRight
                  size={widthPercentage(8)}
                  color={Colors.primary}
                />
              }/>
          </CustomFlippedView>
        </CustomColumnView>

      )}
    </View>
  );
}
