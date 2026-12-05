import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
  StyleSheet,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import Pagination from '@/shared/components/Pagination/Pagination';
import FileSliderItem from '@/shared/forms/components/FileSlider/components/FileSliderItem/FileSliderItem';

type FileSliderProps = {
  files: any[];
  Colors: any;
  /** Card width — defaults to 90% of screen */
  cardWidth?: number;
  hideEyeIcon?: boolean;
  hideDownloadIcon?: boolean;
  hideCancelIcon?: boolean;
  disabled?: boolean;
  onPreview: (file: any) => void;
  onDownload: (file: any) => void;
  onRemove: (index: number) => void;
  onCancelAttachment?: (file: any) => void;
};

export default function FileSlider({
  files,
  Colors,
  cardWidth,
  hideEyeIcon,
  hideDownloadIcon,
  hideCancelIcon,
  disabled,
  onPreview,
  onDownload,
  onRemove,
  onCancelAttachment,
}: FileSliderProps) {
  const CARD_WIDTH = cardWidth ?? widthPercentage(85);
  const SIDE_PADDING = (widthPercentage(85) - CARD_WIDTH) / 2;

  const flatListRef = useRef<any>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);

  // ── looped data (fake-first / fake-last) ──────────────────────────────────
  const loopedData = useMemo(() => {
    if (files.length <= 1) return files;
    return [files[files.length - 1], ...files, files[0]];
  }, [files]);

  // ── jump to real index 1 on mount so fake-first is off-screen ─────────────
  useEffect(() => {
    if (files.length > 1) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 1, animated: false });
      }, 10);
    }
  }, [files.length]);

  // ── handle infinite loop snap ──────────────────────────────────────────────
  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const loopIdx = Math.round(offsetX / CARD_WIDTH);
      const realIdx = loopIdx - 1;

      if (loopIdx === 0) {
        // reached fake-first → jump to real last
        flatListRef.current?.scrollToIndex({
          index: files.length,
          animated: false,
        });
        setIndex(files.length - 1);
        return;
      }

      if (loopIdx === files.length + 1) {
        // reached fake-last → jump to real first
        flatListRef.current?.scrollToIndex({ index: 1, animated: false });
        setIndex(0);
        return;
      }

      setIndex(realIdx);
    },
    [CARD_WIDTH, files.length],
  );

  const getItemLayout = (_: any, i: number) => ({
    length: CARD_WIDTH,
    offset: CARD_WIDTH * i,
    index: i,
  });

  // ── single-file fallback ───────────────────────────────────────────────────
  if (files.length === 0) return null;

  if (files.length === 1) {
    return (
      <View style={styles.wrapper}>
        <View style={[styles.singleCardWrapper, { paddingHorizontal: SIDE_PADDING }]}>
          <FileSliderItem
            file={files[0]}
            index={0}
            Colors={Colors}
            width={CARD_WIDTH}
            hideEyeIcon={hideEyeIcon}
            hideDownloadIcon={hideDownloadIcon}
            hideCancelIcon={hideCancelIcon}
            disabled={disabled}
            onPreview={onPreview}
            onDownload={onDownload}
            onRemove={onRemove}
            onCancelAttachment={onCancelAttachment}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* ── slider ── */}
      <FlatList
        ref={flatListRef}
        data={loopedData}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index: i }) => (
          <FileSliderItem
            file={item}
            // map looped index back to real index for onRemove
            index={i === 0 ? files.length - 1 : i === files.length + 1 ? 0 : i - 1}
            Colors={Colors}
            width={CARD_WIDTH}
            hideEyeIcon={hideEyeIcon}
            hideDownloadIcon={hideDownloadIcon}
            hideCancelIcon={hideCancelIcon}
            disabled={disabled}
            onPreview={onPreview}
            onDownload={onDownload}
            onRemove={onRemove}
            onCancelAttachment={onCancelAttachment}
          />
        )}
        horizontal
        pagingEnabled
        snapToAlignment="center"
        snapToInterval={CARD_WIDTH}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        getItemLayout={getItemLayout}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollToIndexFailed={() => { }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        // centre cards with padding on both sides
        contentContainerStyle={{ paddingHorizontal: SIDE_PADDING }}
        style={{ width: widthPercentage(85), alignSelf: 'center' }}
      />

      {/* ── pagination dots ── */}
      <Pagination
        data={files}
        index={index}
        color={Colors.primary}
        containerSyle={{ top: heightPercentage(12), alignSelf: 'center', alignItems: 'center', alignContent: 'center' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  singleCardWrapper: {
    width: '100%',
  },
});
