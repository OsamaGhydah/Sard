import { View } from 'react-native';
import React, { useMemo } from 'react';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/policies/components/PolicyDetails/PolicyDetails.styles';
import CheckIcon from '@/assets/SVGs/CheckIcon';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Props } from '@/features/policies/components/PolicyDetails/PolicyDetails.types';
import { usePolicyDetails } from '@/features/policies/components/PolicyDetails/usePolicyDetails';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, CustomText } from '@/shared/ui';
import useRTLDirection from '@/shared/hooks/useRTL';

const PolicyDetails = ({ detailsObj, fields }: Props) => {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors, isRTL), [Colors]);

  const { detailsList } = usePolicyDetails({ detailsObj, fields });

  return (
    <View style={styles.coverageContainer}>
      <View>
        <TranslatedText style={styles.coverageTitle}>
          Policy Details
        </TranslatedText>
      </View>
      {(detailsList ?? [])?.map(
        (item: { title: string; desc: string }, index: number) => {
          return (
            <CustomRowView key={index} style={styles.listItem}>
              <View style={styles.checkIcon}>
                <CheckIcon size={widthPercentage(6)} color={'#1CB3F7'} />
              </View>
              <View style={styles.listItemTextContainer}>
                <TranslatedText style={styles.listItemTitle}>
                  {item.title}
                </TranslatedText>
                <CustomText style={styles.listItemDesc}>{item.desc}</CustomText>
              </View>
            </CustomRowView>
          );
        },
      )}
    </View>
  );
};

export default PolicyDetails;
