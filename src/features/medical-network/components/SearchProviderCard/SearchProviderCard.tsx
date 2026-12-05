import {
  TouchableOpacity,
  Linking,
  View,
} from 'react-native';
import { createStyles } from '@/features/medical-network/components/SearchProviderCard/SearchProviderCard.styles';
import { useCallback, useMemo } from 'react';
import useColors from '@/shared/hooks/useColors';
import { ClaimCardPropsType } from '@/features/medical-network/components/SearchProviderCard/SearchProviderCard.types';
import { Card, CustomColumnView, CustomRowView, CustomText } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import LocationDotIcon from '@/assets/SVGs/LocationDotIcon';
import EmailIcon from '@/assets/SVGs/EmailIcon';
import PhoneIcon from '@/assets/SVGs/PhoneIcon';
import { devLog } from '@/shared/utils/logger';


export default function SearchProviderCard(props: ClaimCardPropsType) {

  const Colors = useColors()

  // `createStyles` is runtime-generated; keep this flexible for TS.
  const styles = useMemo(() => createStyles(Colors), [Colors]) as any;

  const iconSize = useMemo(
    () => widthPercentage(1) + heightPercentage(1),
    [],
  );

  const handleOpenMap = useCallback((lat_long: string | null | undefined) => {
    if (!lat_long) return;
    const [lat, lng] = lat_long.replace(/\s+/g, '').split(',');
    if (!lat || !lng) return;
    const zoomLevel = 17;
    const googleUrl = `https://www.google.com/maps/@${lat},${lng},${zoomLevel}z`;
    Linking.openURL(googleUrl).catch(err => {
      devLog('Failed to open map:', err);
    });
  }, []);

  const handleCall = useCallback((mobile: string | null | undefined) => {
    if (!mobile) return;

    // Keep leading "+" if present; remove other non-dial characters.
    const cleaned = mobile.trim().replace(/[^\d+]/g, '');
    if (!cleaned) return;

    const telUrl = `tel:${cleaned}`;
    Linking.openURL(telUrl).catch(err => {
      devLog('Failed to open dialer:', err);
    });
  }, []);

  return (
    <View style={styles.cardWrap}>
      <Card style={styles.card}>
        <CustomRowView style={styles.topRow}>
          <CustomRowView style={styles.titleWrap}>
            <CustomText style={styles.claimTitle} numberOfLines={1}>
              {props?.data?.NAME}
            </CustomText>
          </CustomRowView>
          <CustomRowView style={styles.locationWrap}>
            <TouchableOpacity onPress={() => handleOpenMap(props?.data?.GOOGLE_LOCATION)}>
              <CustomRowView style={styles.locationRow}>
                <LocationDotIcon
                  color={Colors.orange}
                  size={iconSize}
                  style={styles.icon}
                />
                <TranslatedText style={styles.date}>
                  Location
                </TranslatedText>
              </CustomRowView>
            </TouchableOpacity>
          </CustomRowView>
        </CustomRowView>

        <CustomColumnView style={styles.bottomRow}>
          <CustomRowView style={styles.right}>
            <CustomText style={styles.amount}>
              {props?.data?.SEGMENT_CODE}
            </CustomText>
          </CustomRowView>

          <CustomRowView style={styles.right}>
            <EmailIcon
              color={Colors.orange}
              size={iconSize}
            />
            <CustomText style={styles.IconText}>
              {props?.data?.EMAIL}
            </CustomText>
          </CustomRowView>

          <CustomRowView style={styles.right}>
            <PhoneIcon
              color={Colors.orange}
              size={iconSize}
            />
            <TouchableOpacity
              onPress={() => handleCall(props?.data?.MOBILE)}
              disabled={!props?.data?.MOBILE}
            >
              <CustomText style={[styles.IconText, styles.phoneLink]}>
                {props?.data?.MOBILE}
              </CustomText>
            </TouchableOpacity>
          </CustomRowView>
        </CustomColumnView>
      </Card>
    </View>
  );





}
