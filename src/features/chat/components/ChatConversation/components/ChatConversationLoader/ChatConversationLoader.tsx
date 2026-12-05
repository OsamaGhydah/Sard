import React from 'react';
import {View, useWindowDimensions} from 'react-native';
import ContentLoader, {Rect} from 'react-content-loader/native';

/**
 * This skeleton tries to replicate:
 * - Left/Right bubbles with varied widths
 * - Some multi-line bubbles (taller Rect)
 * - An optional date/time divider in the middle
 */
export const ChatConversationLoader: React.FC = () => {
  const { width } = useWindowDimensions();

  // Adjust as needed:
  //  - bubbleHeights for single or multi-line
  //  - bubblePositions (y values) for spacing
  const singleLineHeight = 40;
  const multiLineHeight = 60;  // slightly taller for 2-3 lines
  const cornerRadius = 16;
  const sideMargin = 16;

  // The total height for this skeleton
  // Enough to fit all the placeholders plus spacing
  const totalHeight = 600;

  return (
    <View style={{ flex: 1, backgroundColor: '#FFF' }}>
      <ContentLoader
        speed={2}
        width={width}
        height={totalHeight}
        viewBox={`0 0 ${width} ${totalHeight}`}
        backgroundColor="#f3f3f3"
        foregroundColor="#ecebeb"
      >
        {/** 
         * Example Layout:
         * Bubble #1 (left, single-line)
         * Bubble #2 (right, multi-line)
         * Date Divider
         * Bubble #3 (left, multi-line)
         * Bubble #4 (right, single-line)
         * Bubble #5 (left, single-line)
         * Bubble #6 (right, single-line)
         * Bubble #7 (left, multi-line)
         */}

        {/* Bubble #1 (Left) */}
        <Rect
          x={sideMargin}
          y="16"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.55}
          height={singleLineHeight}
        />

        {/* Bubble #2 (Right, multi-line) */}
        <Rect
          x={width - (width * 0.65) - sideMargin}
          y="80"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.65}
          height={multiLineHeight}
        />

        {/* Date Divider (small rectangle in the center) */}
        <Rect
          x={(width / 2) - 40}
          y="160"
          rx="10"
          ry="10"
          width={80}
          height={20}
        />

        {/* Bubble #3 (Left, multi-line) */}
        <Rect
          x={sideMargin}
          y="200"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.5}
          height={multiLineHeight}
        />

        {/* Bubble #4 (Right, single-line) */}
        <Rect
          x={width - (width * 0.4) - sideMargin}
          y="280"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.4}
          height={singleLineHeight}
        />

        {/* Bubble #5 (Left, single-line) */}
        <Rect
          x={sideMargin}
          y="340"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.45}
          height={singleLineHeight}
        />

        {/* Bubble #6 (Right, single-line) */}
        <Rect
          x={width - (width * 0.5) - sideMargin}
          y="400"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.5}
          height={singleLineHeight}
        />

        {/* Bubble #7 (Left, multi-line) */}
        <Rect
          x={sideMargin}
          y="460"
          rx={cornerRadius}
          ry={cornerRadius}
          width={width * 0.6}
          height={multiLineHeight}
        />
      </ContentLoader>
    </View>
  );
};
