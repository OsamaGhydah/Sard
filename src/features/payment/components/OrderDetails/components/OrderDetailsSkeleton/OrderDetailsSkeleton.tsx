import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import ContentLoader, { Rect } from 'react-content-loader/native';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';

export const OrderDetailsSkeleton = () => {
  const width = useWindowDimensions().width;
  const horizontalMargin = outsideMargin;
  const contentWidth = width - horizontalMargin * 2;

  const headerHeight = heightPercentage(4);
  const rowHeight = heightPercentage(3);
  const cardHeight = heightPercentage(12);
  const spacing = outsideMargin * 2;

  const totalHeight =
    headerHeight * 2 +
    rowHeight * 6 +
    cardHeight * 3 +
    spacing * 8;

  return (
    <View style={{ paddingVertical: mainpadding, flex: 1 }}>
      <ContentLoader
        speed={2}
        width={width}
        height={totalHeight}
        viewBox={`0 0 ${width} ${totalHeight}`}
        backgroundColor="#f3f3f3"
        foregroundColor="#ecebeb"
      >
        <Rect
          x={horizontalMargin}
          y={0}
          rx="6"
          ry="6"
          width={contentWidth * 0.5}
          height={headerHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight + spacing}
          rx="4"
          ry="4"
          width={contentWidth}
          height={rowHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight + spacing * 2 + rowHeight}
          rx="4"
          ry="4"
          width={contentWidth}
          height={rowHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight + spacing * 3 + rowHeight * 2}
          rx="6"
          ry="6"
          width={contentWidth * 0.6}
          height={headerHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight * 2 + spacing * 4 + rowHeight * 2}
          rx="4"
          ry="4"
          width={contentWidth}
          height={cardHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight * 2 + spacing * 5 + rowHeight * 2 + cardHeight}
          rx="4"
          ry="4"
          width={contentWidth}
          height={cardHeight}
        />
        <Rect
          x={horizontalMargin}
          y={headerHeight * 2 + spacing * 6 + rowHeight * 2 + cardHeight * 2}
          rx="4"
          ry="4"
          width={contentWidth}
          height={cardHeight * 0.8}
        />
      </ContentLoader>
    </View>
  );
};
