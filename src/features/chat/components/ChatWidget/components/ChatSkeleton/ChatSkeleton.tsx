import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
import { outsideMargin, mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';

export const ChatSkeleton = () => {
  const { width } = useWindowDimensions();

  const horizontalMargin = outsideMargin;
  const contentWidth = width - horizontalMargin * 2;

  const headerHeight = heightPercentage(6);
  const bubbleHeight = heightPercentage(7);
  const inputHeight = heightPercentage(7);

  return (
    <View style={{ flex: 1, paddingVertical: mainpadding }}>
      <ContentLoader
        speed={1.5}
        width={width}
        height="100%"
        viewBox={`0 0 ${width} 600`}
        backgroundColor="#f3f3f3"
        foregroundColor="#ecebeb"
      >
        {/* HEADER (chat title) */}
        <Rect
          x={horizontalMargin}
          y={10}
          rx="10"
          ry="10"
          width={contentWidth * 0.6}
          height={headerHeight}
        />

        {/* BOT MESSAGE LEFT */}
        <Circle cx={horizontalMargin + 20} cy={120} r={12} />
        <Rect
          x={horizontalMargin + 40}
          y={100}
          rx="12"
          ry="12"
          width={contentWidth * 0.65}
          height={bubbleHeight}
        />

        {/* USER MESSAGE RIGHT */}
        <Rect
          x={contentWidth * 0.35}
          y={200}
          rx="12"
          ry="12"
          width={contentWidth * 0.65}
          height={bubbleHeight}
        />
        <Circle cx={width - horizontalMargin - 20} cy={220} r={12} />

        {/* BOT MESSAGE LEFT 2 */}
        <Circle cx={horizontalMargin + 20} cy={300} r={12} />
        <Rect
          x={horizontalMargin + 40}
          y={280}
          rx="12"
          ry="12"
          width={contentWidth * 0.5}
          height={bubbleHeight}
        />

        {/* USER MESSAGE RIGHT 2 */}
        <Rect
          x={contentWidth * 0.4}
          y={380}
          rx="12"
          ry="12"
          width={contentWidth * 0.6}
          height={bubbleHeight}
        />
        <Circle cx={width - horizontalMargin - 20} cy={400} r={12} />

        {/* INPUT BAR */}
        <Rect
          x={horizontalMargin}
          y={500}
          rx="14"
          ry="14"
          width={contentWidth}
          height={inputHeight}
        />
      </ContentLoader>
    </View>
  );
};
