import React from 'react';
import { View } from 'react-native';
import ContentLoader, { Rect } from 'react-content-loader/native';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const FormSkeleton = ({ fieldsCount = 10 }) => {
  const width: any = widthPercentage(100);

  const horizontalMargin = outsideMargin;
  const contentWidth = width - horizontalMargin * 2;

  const headerHeight = heightPercentage(3);
  const fieldHeight = heightPercentage(6);;
  const fieldSpacing = outsideMargin*2;
  const buttonHeight = heightPercentage(5);

  const totalHeight =
    headerHeight +
    fieldSpacing * (fieldsCount + 1) +
    fieldHeight * fieldsCount +
    buttonHeight +
    outsideMargin; 

  return (
    <View style={{ paddingVertical: mainpadding }}>
      <ContentLoader
        speed={2}
        width={width}
        height={totalHeight}
        viewBox={`0 0 ${width} ${totalHeight}`}
        backgroundColor="#f3f3f3"
        foregroundColor="#ecebeb"
      >
        {/* --- Header --- */}
        <Rect
          x={horizontalMargin}
          y="0"
          rx="6"
          ry="6"
          width={contentWidth * 0.6}
          height={headerHeight}
        />

        {/* --- Fields --- */}
        {Array.from({ length: fieldsCount }).map((_, i) => (
          <Rect
            key={`field-${i}`}
            x={horizontalMargin}
            y={headerHeight + fieldSpacing * (i + 1) + fieldHeight * i}
            rx="8"
            ry="8"
            width={contentWidth}
            height={fieldHeight}
          />
        ))}

        {/* --- Submit Button --- */}
        <Rect
          x={horizontalMargin + contentWidth*.25 }
          y={
            headerHeight +
            fieldSpacing * (fieldsCount + 1) +
            fieldHeight * fieldsCount
          }
          rx="10"
          ry="10"
          width={contentWidth*.5}
          height={buttonHeight}
        />
      </ContentLoader>
    </View>
  );
};
