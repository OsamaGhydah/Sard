import React, { useMemo } from 'react';
import { Linking, TouchableOpacity } from 'react-native';
import { createStyles } from '@/features/branches/components/FicBranches/BranchCard.styles';
import useColors from '@/shared/hooks/useColors';
import { Card, CustomColumnView, CustomRowView, CustomText } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { insideMargin } from '@/shared/theme/globalStyles';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import LocationDotIcon from '@/assets/SVGs/LocationDotIcon';
import { ClaimCardPropsType } from '@/features/branches/components/FicBranches/BranchCard.types';

export default function BrancheCard({ data }: ClaimCardPropsType) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const openMap = async (url?: string) => {
    if (!url) return;
    const can = await Linking.canOpenURL(url);
    if (can) Linking.openURL(url);
  };

  const openPhone = async (phone?: string) => {
    if (!phone) return;

    // sanitize: keep + and digits only
    const sanitized = phone.replace(/[^\d+]/g, '');
    if (!sanitized) return;

    const telUrl = `tel:${sanitized}`;
    // const can = await Linking.canOpenURL(telUrl);
     Linking.openURL(telUrl);
  };

  return (
    <Card style={styles.card}>
      {/* ===== Title Row (ONLY this opens map) ===== */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => openMap(data.mapUrl)}
      >
        <CustomRowView style={styles.titleRow}>
          <LocationDotIcon
            color={Colors.primary}
            size={widthPercentage(1.2) + heightPercentage(1.2)}
            style={styles.icon}
          />

          <CustomText
            numberOfLines={1}
            style={[styles.branchTitle, { marginHorizontal: insideMargin }]}
          >
            {data.branchName}
          </CustomText>
        </CustomRowView>
      </TouchableOpacity>

      {/* ===== Details ===== */}
      <CustomColumnView style={styles.details}>
        {/* Manager */}
        {(data.managerTitle || data.managerName) && (
          <CustomRowView style={styles.detailRow}>
            {data.managerTitle ? (
              <TranslatedText style={styles.detailLabel}>
                {data.managerTitle}
              </TranslatedText>
            ) : null}

            {data.managerTitle && data.managerName ? (
              <CustomText style={styles.colon}>:</CustomText>
            ) : null}

            {data.managerName ? (
              <TranslatedText style={styles.detailValue} numberOfLines={2}>
                {data.managerName}
              </TranslatedText>
            ) : null}
          </CustomRowView>
        )}

        {/* Phone (clickable) */}
        {data.phone ? (
          <CustomRowView style={styles.detailRow}>
            <TranslatedText style={styles.detailLabel}>Phone</TranslatedText>
            <CustomText style={styles.colon}>:</CustomText>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => openPhone(data.phone)}
              style={styles.phonePress}
            >
              <CustomText style={styles.phoneValue}>{data.phone}</CustomText>
            </TouchableOpacity>
          </CustomRowView>
        ) : null}

        {/* Fax (not clickable as requested, but styled same) */}
        {data.fax ? (
          <CustomRowView style={styles.detailRow}>
            <TranslatedText style={styles.detailLabel}>Fax</TranslatedText>
            <CustomText style={styles.colon}>:</CustomText>
            <CustomText style={styles.detailValue}>{data.fax}</CustomText>
          </CustomRowView>
        ) : null}
      </CustomColumnView>
    </Card>
  );
}
