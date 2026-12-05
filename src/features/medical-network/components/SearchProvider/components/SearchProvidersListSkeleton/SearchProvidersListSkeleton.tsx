import React, { memo } from 'react';
import ContentLoader, { Rect } from 'react-content-loader/native';
import { View } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { borderRadius, insideMargin, mainpadding, outsideMargin } from '@/shared/theme/globalStyles';

type Props = {
  count?: number;
};

const CARD_HEIGHT = hp(12.8);

// ✅ This is the REAL inner width of your content
// list padding (mainpadding) + card padding (insideMargin)
const CONTENT_WIDTH = wp(100) - mainpadding * 2 - insideMargin * 2;

const SearchProviderCardSkeleton = memo(() => {
  // Right side group (Location)
  const locationIconSize = wp(3.4);
  const locationTextW = wp(10.5);
  const gap = insideMargin * 0.6;

  const locationGroupW = locationIconSize + gap + locationTextW;
  const locationX = CONTENT_WIDTH - locationGroupW;

  return (
    <View
      style={{
        backgroundColor: Colors.white || '#fff',
        borderRadius: borderRadius,
        padding: insideMargin, // ✅ same as your real Card padding
        marginBottom: outsideMargin * 2, // ✅ same as your real Card spacing
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: wp(1),
        elevation: 1,
        overflow: 'hidden',
      }}
    >
      <ContentLoader
        speed={1.1}
        width={CONTENT_WIDTH} // ✅ draw inside real content width
        height={CARD_HEIGHT}
        backgroundColor="#f1f1f1"
        foregroundColor="#e6e6e6"
      >
        {/* ===== Row 1 ===== */}
        {/* Title (NAME) */}
        <Rect
          x={0}
          y={hp(0.8)}
          rx={wp(1)}
          ry={wp(1)}
          width={CONTENT_WIDTH * 0.72}
          height={hp(2.0)}
        />

        {/* Location (icon + text) aligned to the far right */}
        <Rect
          x={locationX}
          y={hp(0.85)}
          rx={wp(1)}
          ry={wp(1)}
          width={locationIconSize}
          height={locationIconSize}
        />
        <Rect
          x={locationX + locationIconSize + gap}
          y={hp(1.15)}
          rx={wp(1)}
          ry={wp(1)}
          width={locationTextW}
          height={hp(1.4)}
        />

        {/* ===== Row 2 ===== */}
        {/* Segment Code */}
        <Rect
          x={0}
          y={hp(3.6)}
          rx={wp(1)}
          ry={wp(1)}
          width={CONTENT_WIDTH * 0.25}
          height={hp(1.6)}
        />

        {/* ===== Row 3 ===== */}
        {/* Email icon */}
        <Rect
          x={0}
          y={hp(5.7)}
          rx={wp(0.8)}
          ry={wp(0.8)}
          width={wp(3.2)}
          height={wp(3.2)}
        />
        {/* Email text */}
        <Rect
          x={wp(3.2) + insideMargin * 0.8}
          y={hp(5.95)}
          rx={wp(1)}
          ry={wp(1)}
          width={CONTENT_WIDTH * 0.72}
          height={hp(1.6)}
        />

        {/* ===== Row 4 ===== */}
        {/* Phone icon */}
        <Rect
          x={0}
          y={hp(8.3)}
          rx={wp(0.8)}
          ry={wp(0.8)}
          width={wp(3.2)}
          height={wp(3.2)}
        />
        {/* Phone text */}
        <Rect
          x={wp(3.2) + insideMargin * 0.8}
          y={hp(8.55)}
          rx={wp(1)}
          ry={wp(1)}
          width={CONTENT_WIDTH * 0.5}
          height={hp(1.6)}
        />
      </ContentLoader>
    </View>
  );
});

export const SearchProvidersListSkeleton = ({ count = 5 }: Props) => {
  return (
    <View
      style={{
        paddingHorizontal: mainpadding, // ✅ match your screen listContent alignment
        paddingTop: outsideMargin,      // ✅ similar to your screen spacing
        paddingBottom: hp(2),
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <SearchProviderCardSkeleton key={i} />
      ))}
    </View>
  );
};

export default SearchProvidersListSkeleton;
