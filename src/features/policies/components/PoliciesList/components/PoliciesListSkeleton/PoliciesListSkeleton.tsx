import React from 'react';
import ContentLoader, { Rect } from 'react-content-loader/native';
import { View } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

const CARD_HEIGHT = hp(14);
const CARD_RADIUS = wp(3); // more natural on wide screens

const PoliciesListSkeleton = () => {
  return (
    <View style={{ paddingHorizontal: wp(4), paddingTop: hp(2) }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={i}
          style={{
            backgroundColor: Colors.white || '#fff',
            borderRadius: CARD_RADIUS,
            marginBottom: hp(1.5),
            shadowColor: '#000',
            shadowOpacity: 0.05,
            shadowRadius: wp(1),
            elevation: 1,
            overflow: 'hidden',
          }}
        >
          <ContentLoader
            speed={1.2}
            width="100%"
            height={CARD_HEIGHT}
            backgroundColor="#f0f0f0"
            foregroundColor="#e8e8e8"
          >
            {/* Badge */}
            <Rect
              x={wp(4)} // 15px → dynamic
              y={hp(1.6)} // 14px → dynamic
              rx={wp(1.5)}
              ry={wp(1.5)}
              width={wp(20)} // 65px → dynamic
              height={hp(2.8)} // 22px → dynamic
            />

            {/* Policy Number */}
            <Rect
              x={wp(4)}
              y={hp(6)}
              rx={wp(1)}
              ry={wp(1)}
              width={wp(75)} // 75% of width
              height={hp(2)} // 16px → dynamic
            />

            {/* Valid Date */}
            <Rect
              x={wp(4)}
              y={hp(9)}
              rx={wp(1)}
              ry={wp(1)}
              width={wp(60)} // 60% of width
              height={hp(1.8)} // 14px → dynamic
            />

            {/* Options Icon (3 dots) */}
            <Rect
              x={wp(88)} // 90% of width
              y={hp(2.5)} // 25px → dynamic
              rx={wp(1)}
              ry={wp(1)}
              width={wp(4)} // 16px → dynamic
              height={wp(4)} // square
            />
          </ContentLoader>
        </View>
      ))}
    </View>
  );
};

export default PoliciesListSkeleton;
