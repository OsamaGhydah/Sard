import useRTLDirection from '@/shared/hooks/useRTL';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { useSelector } from 'react-redux';
import { createStyles } from '@/shared/components/StepsBar/StepsBar.styles';
import ChevronRight from '@/assets/SVGs/ChevronRight';
import { CustomFlippedView, CustomText } from '@/shared/ui';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { iconSize } from '@/shared/theme/globalStyles';
import CheckIcon from '@/assets/SVGs/CheckIcon';

type StepLayout = { x: number; width: number };

type Props = {
  steps?: any[];
  activeIndex?: number; // real index (0-based)
};

const StepsBar = ({ steps = [], activeIndex = 0 }: Props) => {
  const isRTL = useRTLDirection();

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const scrollRef = useRef<ScrollView | null>(null);

  const scrollWidthRef = useRef(0);
  const contentWidthRef = useRef(0);
  const stepWidthRef = useRef(widthPercentage(13));

  const [currentX, setCurrentX] = useState(0);

  // store layout by VISUAL index (index inside renderedSteps)
  const stepLayoutsRef = useRef<Record<number, StepLayout>>({});
  const [layoutTick, setLayoutTick] = useState(0);

  const clamp = (v: number, min: number, max: number) =>
    Math.max(min, Math.min(v, max));

  /** reverse visually only */
  const renderedSteps = useMemo(
    () => (isRTL ? [...steps].reverse() : steps),
    [steps, isRTL],
  );

  /** active index visually */
  const visualIndex = useMemo(() => {
    const n = steps.length;
    if (!n) return 0;
    return isRTL ? n - 1 - activeIndex : activeIndex;
  }, [isRTL, steps.length, activeIndex]);

  const maxScroll = Math.max(
    contentWidthRef.current - scrollWidthRef.current,
    0,
  );

  const onScrollLayout = (e: LayoutChangeEvent) => {
    scrollWidthRef.current = e.nativeEvent.layout.width;
    setLayoutTick(t => t + 1);
  };

  const onContentSizeChange = (w: number) => {
    contentWidthRef.current = w;
    setLayoutTick(t => t + 1);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentX(e.nativeEvent.contentOffset.x);
  };

  // scroll to active using measured x (reliable)
  const scrollToVisual = useCallback((vIndex: number, animated = true) => {
    const layout = stepLayoutsRef.current[vIndex];
    if (!layout) return;

    const scrollW = scrollWidthRef.current;
    const contentW = contentWidthRef.current;
    if (scrollW <= 0 || contentW <= 0) return;

    const max = Math.max(contentW - scrollW, 0);

    // center the step wrapper in the viewport
    const desired = layout.x + layout.width / 2 - scrollW / 2;
    const target = clamp(desired, 0, max);

    setCurrentX(target);
    scrollRef.current?.scrollTo({ x: target, animated });
  }, []);

  // scroll to active step after layouts are measured
  useEffect(() => {
    if (!stepLayoutsRef.current[visualIndex]) return;

    // Android sometimes needs 2 frames
    const id1 = requestAnimationFrame(() => {
      const id2 = requestAnimationFrame(() => {
        scrollToVisual(visualIndex, true);
      });
      return () => cancelAnimationFrame(id2);
    });

    return () => cancelAnimationFrame(id1);
  }, [visualIndex, layoutTick, scrollToVisual]);

  const scrollRight = () => {
    const target = Math.min(currentX + stepWidthRef.current, maxScroll);
    setCurrentX(target);
    scrollRef.current?.scrollTo({ x: target, animated: true });
  };

  const scrollLeft = () => {
    const target = Math.max(currentX - stepWidthRef.current, 0);
    setCurrentX(target);
    scrollRef.current?.scrollTo({ x: target, animated: true });
  };

  // keep your existing width logic
  const lineW = steps.length == 2 ? steps.length * 14 : 12.6;

  return (
    <View style={styles.wrapper}>
      {/* left arrow */}
      <CustomFlippedView isRTL={true}>
        <TouchableOpacity
          disabled={currentX <= 0}
          style={[styles.arrowBtn, currentX <= 0 && styles.disabledArrow]}
          onPress={scrollLeft}
        >
          <ChevronRight size={iconSize * 1.5} color={'#67788fff'} />
        </TouchableOpacity>
      </CustomFlippedView>

      {/* scroll */}
      <ScrollView
        horizontal
        ref={scrollRef}
        showsHorizontalScrollIndicator={false}
        onLayout={onScrollLayout}
        onContentSizeChange={onContentSizeChange}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.container}>
          {renderedSteps.map((step: any, index: number) => {
            // real index in original array (your business logic)
            const realIndex = isRTL ? steps.length - 1 - index : index;

            const isCompleted = realIndex < activeIndex;
            const isActive = realIndex === activeIndex;

            // ✅ VISUAL positions (fix English line placement)
            const hasLeftLine = index > 0;
            const hasRightLine = index < renderedSteps.length - 1;

            // ✅ line coloring logic (same meaning as before)
            const leftCompleted = !isRTL ? realIndex <= activeIndex : realIndex < activeIndex;
            const rightCompleted = !isRTL ? realIndex < activeIndex : realIndex <= activeIndex;

            const isFirstStep = index === 0;

            return (
              <View
                key={index}
                style={styles.stepWrapper}
                onLayout={e => {
                  const { x, width } = e.nativeEvent.layout;

                  // measure this visual step position for scroll-to-active
                  stepLayoutsRef.current[index] = { x, width };
                  setLayoutTick(t => t + 1);

                  // keep your arrow paging width measurement
                  if (isFirstStep) {
                    const w = e.nativeEvent.layout.width;
                    if (w > 0) stepWidthRef.current = w;
                  }
                }}
              >
                {/* ✅ LEFT connector (visual) */}
                {hasLeftLine && (
                  <View
                    style={[
                      styles.line,
                      { width: widthPercentage(lineW) },
                      leftCompleted && styles.lineCompleted,
                    ]}
                  />
                )}

                {/* Circle */}
                <View
                  style={[
                    styles.circle,
                    isCompleted && styles.completedCircle,
                    isActive && styles.activeCircle,
                  ]}
                >
                  {!isCompleted ? (
                    <CustomText
                      style={[
                        styles.textStyle,
                        isActive && styles.activeTextStyle,
                      ]}
                    >
                      {realIndex + 1}
                    </CustomText>
                  ) : (
                    <CheckIcon
                      size={widthPercentage(1) + heightPercentage(1)}
                      color={Colors.white}
                    />
                  )}
                </View>

                {/* ✅ RIGHT connector (visual) */}
                {hasRightLine && (
                  <View
                    style={[
                      styles.line,
                      { width: widthPercentage(lineW) },
                      rightCompleted && styles.lineCompleted,
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* right arrow */}
      <CustomFlippedView isRTL={false}>
        <TouchableOpacity
          disabled={currentX >= maxScroll}
          style={[
            styles.arrowBtn,
            currentX >= maxScroll && styles.disabledArrow,
          ]}
          onPress={scrollRight}
        >
          <ChevronRight size={iconSize * 1.5} color={'#67788fff'} />
        </TouchableOpacity>
      </CustomFlippedView>
    </View>
  );
};

export default StepsBar;
