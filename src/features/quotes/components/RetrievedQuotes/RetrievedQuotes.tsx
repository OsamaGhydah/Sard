import { View } from 'react-native';
import React, { useCallback, useState } from 'react';
import { QuoteApi } from '@/features/quotes/components/RetrievedQuotes/RetrievedQuotes.types';
import QuoteCard from '@/features/quotes/components/QuoteCard/QuoteCard';
import { widthPercentage } from '@/shared/utils/dimensions';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { brandColors } from '@/shared/theme/brandTokens';
import { styles } from '@/features/quotes/components/RetrievedQuotes/RetrievedQuotes.styles';
import { FlatList } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '@/shared/navigation/routes';
import { newProductId } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { deactivateAllCartsApi, getCartDetailsByReferenceId } from '@/shared/api/cart.api';
import { Loader } from '@/shared/ui';
import { TravelQuotation } from '@/features/travel';
import { devLog } from '@/shared/utils/logger';

type PropsType = {
  quotes: QuoteApi[];
};
const RetrievedQuotes = ({ quotes }: PropsType) => {
  const [isLoading, setIsLoading] = useState(false);

  const formatAmount = useCallback((value?: string) => {
    const num = Number(value ?? 0);
    return `${num} JOD`;
  }, []);

  const navigation: any = useNavigation();

  const formatDate = useCallback((iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  }, []);

  const onRetrieve = useCallback(async (item: QuoteApi) => {
    devLog(item, 'ITEM ..');

    try {
      // if (
      //   item?.isConverted === QuoteIsConvertedType.notConverted &&
      //   item?.canBeUpdated &&
      //   item?.requireApproval !== RequireApprovalType.notRequireApproval
      // ) {
      //   let userPropRes: any = await getUserPropertiesByCriteria(item?.id);
      //   navigation.navigate(Routes.FormBuilderScreen, {
      //     headerText: 'Travel Insurance',
      //     retrievedQuotes: userPropRes.data,
      //     ProductId: userPropRes?.data?.PRODUCTID,
      //   });
      // }
      if (
        item.QuotationStatus == 9 ||
        item.IsConverted == 1 ||
        new Date(item.QuotationExpiryDate) < new Date()
      ) {
        openSnackBar(
          'can not be retrieved because its either been converted or has expired',
          false,
          true,
        );
      } else {
        setIsLoading(true);
        const deactivateAllCartRes = await deactivateAllCartsApi();

        devLog(deactivateAllCartRes, 'Deactivate Response ...');

        let specificUserCart = await getCartDetailsByReferenceId(
          item.SegmentCode,
        );

        const cartId = specificUserCart?.id;

        let additionalDetails: Record<string, unknown> | undefined;
        try {
          const raw = specificUserCart?.items?.[0]?.additionalDetails;
          additionalDetails =
            raw && typeof raw === 'string' ? JSON.parse(raw) : undefined;
        } catch {
          additionalDetails = undefined;
        }

        if (!cartId || !additionalDetails || typeof additionalDetails !== 'object') {
          openSnackBar(
            'Could not load this quote. Please try again.',
            false,
            true,
          );
          return;
        }

        navigation.navigate(Routes.NewTravel, {
          headerText: 'New Travel',
          ProductId: newProductId.newTravel,
          additionalDetails: additionalDetails as TravelQuotation,
          cardId: cartId,
        });
      }
    } catch (err) {
      openSnackBar('Something went wrong, please try again.', false, true);
    } finally {
      setIsLoading(false);
    }

    // Add your retrieval logic here
  }, []);

  const renderQuoteCard = useCallback(
    ({ item }: { item: QuoteApi }) => (
      <QuoteCard
        title={item.SegmentCode}
        subtitle={`${formatDate(item.QuotationExpiryDate)}`}
        amount={formatAmount(item.NetPremium.toString())}
        onPress={() => onRetrieve(item)}
      />
    ),
    [formatAmount, formatDate, onRetrieve],
  );

  const renderSeparator = useCallback(
    () => <View style={styles.separator} />,
    [],
  );

  const renderEmptyState = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <BrandIcon name="search" size={widthPercentage(9)} color={brandColors.brandBlue} />
        </View>
        <TranslatedText style={styles.emptyTitle}>No quotes found</TranslatedText>
        <TranslatedText style={styles.emptyText}>Check the NID or quote number and try again.</TranslatedText>
      </View>
    ),
    [],
  );

  const keyExtractor = useCallback(
    (item: QuoteApi) => String(item.SegmentCode),
    [],
  );

  return (
    <>
      <FlatList
        data={quotes}
        keyExtractor={keyExtractor}
        renderItem={renderQuoteCard}
        ItemSeparatorComponent={renderSeparator}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        initialNumToRender={12}
      />
      <Loader loading={isLoading} opacity={0.3} />
    </>
  );
};

export default RetrievedQuotes;
