import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { Loader, PageHeader } from '@/shared/ui';
import { CustomText } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  GetNotifications,
  REMOVE_NOTIFICATIONS,
  getNotificationCount,
  viewMobileNotification,
} from '@/shared/store/actions/NotificationActions';
import { handleDeepLink } from '@/shared/lib/deepLinks';
import { BaseUrlSecondary } from '@/shared/config/env';

const BORDER = '#E3E8EE';

const safeParse = (s?: string) => {
  try {
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
};

const formatDateTime = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => ('0' + n).slice(-2);
  const h = d.getHours() % 12 || 12;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} · ${h}:${pad(d.getMinutes())} ${
    d.getHours() >= 12 ? 'PM' : 'AM'
  }`;
};

const NotificationCard = ({ item }: { item: any }) => {
  const dispatch = useDispatch();
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  const data = safeParse(item?.data);
  const push = safeParse(data?.Properties?.PushNotificationData);

  const onPress = () => {
    dispatch(viewMobileNotification(push?.NewsLetterId));
    if (!push?.Link) return;
    try {
      handleDeepLink({ url: push.Link });
    } catch {}
  };

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[row, styles.card]}>
      {push?.Image ? (
        <Image source={{ uri: BaseUrlSecondary + '/' + push.Image }} style={styles.thumb} resizeMode="cover" />
      ) : (
        <View style={styles.iconBubble}>
          <BrandIcon name="bell" size={widthPercentage(5.2)} color={brandColors.brandBlue} />
        </View>
      )}
      <View style={styles.flex}>
        {!!data?.Title && (
          <CustomText style={[styles.title, align]} numberOfLines={2}>
            {data.Title}
          </CustomText>
        )}
        {!!data?.Message && (
          <CustomText style={[styles.body, align]} numberOfLines={3}>
            {data.Message}
          </CustomText>
        )}
        <View style={[row, styles.meta]}>
          <BrandIcon name="clock" size={widthPercentage(3.4)} color={brandColors.iconInactive} />
          <CustomText style={styles.date}>{formatDateTime(item?.createdOn)}</CustomText>
        </View>
      </View>
      {!!push?.Link && (
        <BrandIcon name="chevron_right" size={widthPercentage(4.5)} color={brandColors.iconInactive} />
      )}
    </TouchableOpacity>
  );
};

const EmptyState = () => (
  <View style={styles.empty}>
    <View style={styles.emptyIcon}>
      <BrandIcon name="bell" size={widthPercentage(9)} color={brandColors.brandBlue} />
    </View>
    <TranslatedText style={styles.emptyTitle}>No notifications yet</TranslatedText>
    <TranslatedText style={styles.emptyText}>
      Updates about your policies, claims and offers will show up here.
    </TranslatedText>
  </View>
);

const NotificationScreen = () => {
  const dispatch = useDispatch();
  const scrollRef = useRef<FlatList>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [isCleanUp, setIsCleanUp] = useState(false);

  const notifications: any[] =
    useSelector((s: SystemReducerStatesType) => s.Notification.notification) ?? [];
  const notificationRecived = useSelector((s: SystemReducerStatesType) => s.Notification.reciveNotification);
  const UserInfo: any = useSelector((s: SystemReducerStatesType) => s.Auth.UserInfo);
  const loading: boolean = useSelector((s: SystemReducerStatesType) => s.Notification.isloading);

  useFocusEffect(
    useCallback(() => {
      setIsCleanUp(false);
      dispatch({ type: REMOVE_NOTIFICATIONS });
      dispatch(GetNotifications(0));
      scrollRef.current?.scrollToOffset({ animated: true, offset: 0 });
      return () => {
        setIsCleanUp(true);
        dispatch(getNotificationCount());
        dispatch({ type: REMOVE_NOTIFICATIONS });
        setPageNumber(0);
      };
    }, [notificationRecived, UserInfo?.isGuestUser]),
  );

  const handleRefresh = () => {
    setPageNumber(0);
    dispatch({ type: REMOVE_NOTIFICATIONS });
    dispatch(GetNotifications(0));
  };

  const fetchMore = () => {
    if (loading || !notifications.length) return;
    const next = pageNumber + 1;
    setPageNumber(next);
    dispatch(GetNotifications(next));
  };

  return (
    <CustomLayout background="tinted" Header={<PageHeader title="Notifications" />}>
      <FlatList
        ref={scrollRef}
        style={styles.flex}
        data={notifications}
        renderItem={({ item }) => <NotificationCard item={item} />}
        keyExtractor={(item, index) => String(item?.id ?? index)}
        contentContainerStyle={[styles.list, !notifications.length && styles.flexGrow]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={handleRefresh} />}
        onEndReached={fetchMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={!loading && !isCleanUp ? <EmptyState /> : undefined}
      />
      <Loader loading={loading} opacity={0.2} color="white" />
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexGrow: { flexGrow: 1 },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  // Room at the bottom for the floating tab bar.
  list: {
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(2),
    paddingBottom: heightPercentage(14),
    gap: heightPercentage(1.2),
  },
  card: {
    alignItems: 'flex-start',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(4),
    padding: widthPercentage(3.5),
  },
  iconBubble: {
    width: widthPercentage(11),
    height: widthPercentage(11),
    borderRadius: widthPercentage(3),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: widthPercentage(14),
    height: widthPercentage(14),
    borderRadius: widthPercentage(3),
    backgroundColor: brandColors.surfaceTint,
  },
  title: { color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontWeight: '700' },
  body: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.3),
    lineHeight: widthPercentage(4.9),
    marginTop: heightPercentage(0.4),
  },
  meta: { alignItems: 'center', gap: widthPercentage(1.5), marginTop: heightPercentage(0.9) },
  date: { color: brandColors.iconInactive, fontSize: widthPercentage(3) },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: widthPercentage(8) },
  emptyIcon: {
    width: widthPercentage(20),
    height: widthPercentage(20),
    borderRadius: widthPercentage(10),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(2),
  },
  emptyTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.4), fontWeight: '700' },
  emptyText: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.3),
    textAlign: 'center',
    marginTop: heightPercentage(0.8),
    lineHeight: widthPercentage(5),
  },
});

export default NotificationScreen;
