import React, { useCallback, useMemo } from 'react';
import { FlatList, ListRenderItem, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Buffer } from 'buffer';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomText, Loader, PageHeader } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Routes } from '@/shared/navigation/routes';
import { downloadFile, openSnackBar } from '@/shared/utils/helpers';
import { AppDispatch, RootState as SystemReducerStatesType } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';
import { ISOA } from '@/features/policies/types/ISOA';
import { IGetSOAPayload, getCustomerStatement } from '@/features/policies/store/SOAActions';

enum DocumentType {
  Text = 1,
  PDF = 2,
  Excel = 3,
}

const EMPTY_ARRAY: ISOA[] = [];

const fmtAmount = (n?: number) =>
  (n ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

// Statement of account (new style): balance summary card with PDF / Excel
// downloads, then the related transactions (tap one for its details).
// The first row returned by the API carries the summary totals.
export default function SOASummaryScreen() {
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const navigation: any = useNavigation();
  const SOAForm = useRoute().params as IGetSOAPayload;
  const dispatch: any = useDispatch<AppDispatch>();

  const results: ISOA[] = useSelector((s: SystemReducerStatesType) => s.SOA.SOAList) ?? EMPTY_ARRAY;
  const isLoading = useSelector((s: SystemReducerStatesType) => s.SOA.isLoading);

  const first: ISOA | undefined = results[0];
  const transactions = useMemo(() => results.slice(1), [results]);

  const printDocument = async (docType: DocumentType) => {
    const bodyRequest = {
      SearchCriteria: {
        Branches: SOAForm.branches,
        CustomerId: SOAForm.customerId,
        IsPosted: SOAForm.isPosted,
        FromDate: SOAForm.fromDate,
        ToDate: SOAForm.toDate,
        Currency: SOAForm.currency,
        CompanyId: SOAForm.companyId,
        StatementType: SOAForm.statementType,
        Account: null,
        CoreToken: null,
        SessionId: null,
        ExRate: null,
        ShowInForeign: 1,
      },
      ResponseType: docType,
    };
    try {
      const response = await dispatch(getCustomerStatement(bodyRequest));
      const document = response?.data ? Buffer.from(response.data).toString('base64') : '';
      if (document) {
        downloadFile('base64', 'SOA', docType === DocumentType.PDF ? 'pdf' : 'xlsx', '', document, dispatch);
      } else {
        openSnackBar('Empty or invalid document data', false, true);
      }
    } catch (err) {
      devLog(err, 'SOA download');
      openSnackBar('Something went wrong!', false, true);
    }
  };

  const DownloadButton = ({ label, icon, type }: { label: string; icon: BrandIconName; type: DocumentType }) => (
    <TouchableOpacity activeOpacity={0.8} onPress={() => printDocument(type)} style={[row, styles.download]}>
      <BrandIcon name={icon} size={widthPercentage(4.4)} color={brandColors.brandBlue} />
      <TranslatedText style={styles.downloadText}>{label}</TranslatedText>
    </TouchableOpacity>
  );

  const header = (
    <View>
      <View style={styles.hero}>
        <TranslatedText style={[styles.heroCaption, align]}>Closing balance</TranslatedText>
        <CustomText style={[styles.heroValue, align]}>{fmtAmount(first?.closE_BALANCE)}</CustomText>
        <View style={[row, styles.heroGrid]}>
          {[
            { label: 'Open balance', value: first?.opeN_BALANCE },
            { label: 'Total credit', value: first?.cR_AMOUNT },
            { label: 'Total debit', value: first?.dR_AMOUNT },
          ].map(x => (
            <View key={x.label} style={styles.heroCell}>
              <TranslatedText style={[styles.heroCellLabel, align]}>{x.label}</TranslatedText>
              <CustomText style={[styles.heroCellValue, align]} numberOfLines={1}>
                {fmtAmount(x.value)}
              </CustomText>
            </View>
          ))}
        </View>
      </View>

      <View style={[row, styles.downloads]}>
        <DownloadButton label="Download PDF" icon="download" type={DocumentType.PDF} />
        <DownloadButton label="Download Excel" icon="file" type={DocumentType.Excel} />
      </View>

      <View style={[row, styles.sectionRow]}>
        <View style={styles.accent} />
        <TranslatedText style={styles.sectionTitle}>Related transactions</TranslatedText>
      </View>
    </View>
  );

  const renderItem: ListRenderItem<ISOA> = useCallback(
    ({ item }) => (
      <TouchableOpacity
        activeOpacity={0.85}
        style={[row, styles.tx]}
        onPress={() => navigation.navigate(Routes.SOATransaction, { tx: item })}
      >
        <View style={styles.txIcon}>
          <BrandIcon name="receipt" size={widthPercentage(4.8)} color={brandColors.brandBlue} />
        </View>
        <View style={styles.flex}>
          <View style={[row, styles.txTitleRow]}>
            <TranslatedText style={styles.txTitle}>Transaction no</TranslatedText>
            <CustomText style={styles.txTitle}>{String(item.journaL_NO ?? '-')}</CustomText>
          </View>
          <CustomText style={[styles.txSub, align]}>{fmtDate(item.journaL_DATE)}</CustomText>
        </View>
        <BrandIcon
          name={isRTL ? 'chevron_left' : 'chevron_right'}
          size={widthPercentage(4.5)}
          color={brandColors.iconInactive}
        />
      </TouchableOpacity>
    ),
    [isRTL, navigation],
  );

  return (
    <CustomLayout background="tinted" Header={<PageHeader title="Statement of account" />}>
      <FlatList
        data={transactions}
        keyExtractor={(item, index) => `${item.transactioN_ID ?? 'tx'}_${index}`}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          !isLoading ? (
            <TranslatedText style={styles.empty}>No transactions in this period</TranslatedText>
          ) : undefined
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        windowSize={7}
      />
      <Loader loading={isLoading} opacity={0.2} />
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  // Room at the bottom for the floating tab bar.
  list: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(14) },
  hero: { backgroundColor: brandColors.navy, borderRadius: widthPercentage(4), padding: widthPercentage(4.5) },
  heroCaption: { color: '#B9C7D6', fontSize: widthPercentage(3.1) },
  heroValue: { color: '#FFFFFF', fontSize: widthPercentage(6.4), fontWeight: '700', marginTop: heightPercentage(0.4) },
  heroGrid: {
    marginTop: heightPercentage(1.8),
    paddingTop: heightPercentage(1.5),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    gap: widthPercentage(3),
  },
  heroCell: { flex: 1 },
  heroCellLabel: { color: '#B9C7D6', fontSize: widthPercentage(2.9) },
  heroCellValue: { color: '#FFFFFF', fontSize: widthPercentage(3.5), fontWeight: '700', marginTop: heightPercentage(0.3) },
  downloads: { gap: widthPercentage(3), marginTop: heightPercentage(1.5) },
  download: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(5.6),
    borderRadius: widthPercentage(3.5),
    borderWidth: 1,
    borderColor: '#DCE8F4',
    backgroundColor: '#FFFFFF',
  },
  downloadText: { color: brandColors.brandBlue, fontSize: widthPercentage(3.4), fontWeight: '700' },
  sectionRow: { alignItems: 'center', gap: widthPercentage(2), marginTop: heightPercentage(2.6), marginBottom: heightPercentage(1.2) },
  accent: { width: 4, height: widthPercentage(4.5), borderRadius: 2, backgroundColor: brandColors.brandBlue },
  sectionTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.2), fontWeight: '700' },
  separator: { height: heightPercentage(1) },
  tx: {
    alignItems: 'center',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8EE',
    borderRadius: widthPercentage(4),
    padding: widthPercentage(3.5),
  },
  txIcon: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(3),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitleRow: { gap: widthPercentage(1.2) },
  txTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(3.6), fontWeight: '700' },
  txSub: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1), marginTop: heightPercentage(0.3) },
  empty: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.4),
    textAlign: 'center',
    marginTop: heightPercentage(3),
  },
});
