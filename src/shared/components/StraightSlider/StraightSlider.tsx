import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  Animated,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import SlideItem from '@/shared/components/SlideItem/SlideItem';
import Pagination from '@/shared/components/Pagination/Pagination';
import { useFocusEffect } from '@react-navigation/native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { createStyles } from '@/shared/components/StraightSlider/StraightSlider.styles';
import { Colors } from '@/shared/theme/colors';

export type PropsType = {
  HomeBanner: any[];
  Colors?: any;
  height?: number;
  width?: number;
  paginationStyle?: any;
  paginationColor?: any;
};

export default function StraightSlider(props: PropsType) {
  const [index, setIndex] = useState(0);
  const [isUserScrolling, setIsUserScrolling] = useState(false);

  const ITEM_WIDTH = props.width ? props.width : widthPercentage(100);
  const paddingHorizontal = props.width ? (widthPercentage(100) - props.width) / 2 : 0;

  const flatListRef = useRef<any>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const autoScrollInterval = useRef<ReturnType<typeof setTimeout> | null>(null);

  const HomeBanner = props.HomeBanner ?? [];

  const loopedData = useMemo(() => {
    if (HomeBanner.length <= 1) return HomeBanner;
    return [
      HomeBanner[HomeBanner.length - 1], // fake first
      ...HomeBanner,                     // real items
      HomeBanner[0],                     // fake last
    ];
  }, [HomeBanner]);


  const styles = useMemo(
    () => createStyles(props.Colors ?? Colors, props.height ?? props.height),
    [Colors, props.Colors]
  );

  const startAutoScroll = useCallback(() => {
    if (autoScrollInterval.current) clearInterval(autoScrollInterval.current);

    if (HomeBanner.length <= 1) return;

    autoScrollInterval.current = setInterval(() => {
      setIndex(prevIndex => {
        const next = (prevIndex + 1) % HomeBanner.length;
        flatListRef.current?.scrollToIndex({ index: next + 1, animated: true });
        return next;
      });
    }, 5000);
  }, [HomeBanner.length]);

  // Start on focus
  useFocusEffect(
    useCallback(() => {
      if (!isUserScrolling) startAutoScroll();
      return () => autoScrollInterval.current && clearInterval(autoScrollInterval.current);
    }, [isUserScrolling, startAutoScroll])
  );

  // Restart when user stops scrolling
  useEffect(() => {
    if (!isUserScrolling) startAutoScroll();
  }, [isUserScrolling, startAutoScroll]);

  // -----------------------------------------------------------
  // 4️⃣ Fix: instant jump when reaching fake items
  // -----------------------------------------------------------
  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const loopIndex = Math.round(offsetX / ITEM_WIDTH);      // 0 → N+1
    const realIndex = loopIndex - 1;                         // -1 → N-1

    // User reached the fake first item (index 0)
    if (loopIndex === 0) {
      flatListRef.current?.scrollToIndex({ index: HomeBanner.length, animated: false });
      setIndex(HomeBanner.length - 1);
      setIsUserScrolling(false);
      return;
    }

    // User reached the fake last item (index N+1)
    if (loopIndex === HomeBanner.length + 1) {
      flatListRef.current?.scrollToIndex({ index: 1, animated: false });
      setIndex(0);
      setIsUserScrolling(false);
      return;
    }

    // Normal scroll: update real index
    setIndex(realIndex);
    setIsUserScrolling(false);
  };

  const onTouchStart = () => {
    autoScrollInterval.current && clearInterval(autoScrollInterval.current);
    setIsUserScrolling(true);
  };

  const getItemLayout = (_: any, index: number) => ({
    length: ITEM_WIDTH,
    offset: ITEM_WIDTH * index,
    index,
  });


  useEffect(() => {
    if (HomeBanner.length > 1) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 1, animated: false });
      }, 10);
    }
  }, [HomeBanner.length]);

  return (
    <View>
      <View style={styles.SliderContainer}>
        <View style={styles.slider}>
          {HomeBanner.length != 1 ? <FlatList
            ref={flatListRef}
            data={loopedData}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => (
              <SlideItem
                width={props.width}
                height={props.height}
                Colors={props.Colors}
                item={item}
              />
            )}
            horizontal
            pagingEnabled
            snapToAlignment="center"
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScrollEnd}
            getItemLayout={getItemLayout}
            onScrollToIndexFailed={() => { }}
            onTouchStart={onTouchStart}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false }
            )}
            style={{ width: widthPercentage(100) }}
            contentContainerStyle={{ top: heightPercentage(-1) }}
            snapToInterval={props.width}
          /> : <SlideItem
            width={props.width}
            height={props.height}
            Colors={props.Colors}
            item={HomeBanner[0]}
          />}
        </View>
      </View>

      {/* Pagination uses REAL data (N items) */}
      {HomeBanner.length > 1 && (
        <Pagination
          color={props.paginationColor}
          containerSyle={props.paginationStyle}
          data={HomeBanner}
          index={index}
        />
      )}
    </View>
  );
}
