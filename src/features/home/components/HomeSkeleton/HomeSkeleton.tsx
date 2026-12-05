import React from 'react';
import { View, StyleSheet } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { heightPercentage as hp, widthPercentage as wp } from '@/shared/utils/dimensions';
import { mainpadding } from '@/shared/theme/globalStyles';

const HomeSkeleton = () => {
  const isRTL = false; // connect redux when needed
  const insets = useSafeAreaInsets();

  const primaryColor = '#E0E0E0';
  const secondaryColor = '#F5F5F5';

  return (
    <SafeAreaView style={styles.mainContainer} edges={['top', 'left', 'right']}>
      <View style={styles.container}>

        {/* Header */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(8)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          rtl={isRTL}
        >
          <Circle cx={wp(6)} cy={hp(4)} r={wp(3)} />
          <Circle cx={wp(14)} cy={hp(4)} r={wp(3)} />
          <Rect x={wp(70)} y={hp(2.5)} rx={6} ry={6} width={wp(22)} height={hp(3)} />
        </ContentLoader>

        {/* Profile Card */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(10)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          style={{ marginTop: hp(2) }}
          rtl={isRTL}
        >
          <Rect x={0} y={0} rx={12} ry={12} width={wp(92)} height={hp(9)} />
          <Circle cx={wp(8)} cy={hp(4.5)} r={wp(3)} />
          <Rect x={wp(15)} y={hp(3.5)} rx={4} ry={4} width={wp(40)} height={hp(2)} />
        </ContentLoader>

        {/* Banner */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(22)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          style={{ marginTop: hp(2) }}
          rtl={isRTL}
        >
          <Rect x={0} y={0} rx={16} ry={16} width={wp(92)} height={hp(20)} />
        </ContentLoader>

        {/* Products Title */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(4)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          style={{ marginTop: hp(3) }}
          rtl={isRTL}
        >
          <Rect x={0} y={0} rx={4} ry={4} width={wp(30)} height={hp(2)} />
        </ContentLoader>

        {/* Products (2 x 2) */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(26)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          rtl={isRTL}
        >
          {[0, 1, 2, 3].map((_, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);

            const x = col === 0 ? wp(20) : wp(70);
            const y = row * hp(13);

            return (
              <React.Fragment key={i}>
                <Circle cx={x} cy={y + hp(5)} r={wp(7)} />
                <Rect
                  x={x - wp(8)}
                  y={y + hp(11)}
                  rx={4}
                  ry={4}
                  width={wp(16)}
                  height={hp(1.6)}
                />
              </React.Fragment>
            );
          })}
        </ContentLoader>

        {/* Bottom Tab */}
        <ContentLoader
          speed={1.2}
          width={wp(100)}
          height={hp(9)}
          backgroundColor={primaryColor}
          foregroundColor={secondaryColor}
          style={{ marginTop: hp(2), paddingBottom: insets.bottom }}
        >
          {[0, 1, 2, 3].map((i) => (
            <Circle key={i} cx={wp(15) + i * wp(22)} cy={hp(4)} r={wp(3)} />
          ))}
        </ContentLoader>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: mainpadding,
  },
});

export default HomeSkeleton;
