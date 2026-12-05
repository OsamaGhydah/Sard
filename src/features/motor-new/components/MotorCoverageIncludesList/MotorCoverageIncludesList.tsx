import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/motor-new/components/MotorCoverageIncludesList/MotorCoverageIncludesList.styles';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import PlusIcon from '@/assets/SVGs/PlusIcon';
import XIcon from '@/assets/SVGs/XIcon';
import { widthPercentage } from '@/shared/utils/dimensions';
import { CustomColumnView, CustomRowView } from '@/shared/ui';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  calculateQuotation,
  DeleteCoverPremium,
  InsertPolicyCovers,
  LoadCoverPremium,
  LoadPolicyCovers,
  LoadQuotation,
} from '../../api/motor.api';
import { openSnackBar } from '@/shared/utils/helpers';
import AddCoverageModal from '@/features/motor-new/components/MotorCoverageIncludesList/AddCoverageModal';
import {
  CoverTypeItem,
  getIncludedCovers,
  mapPolicyCoversResponse,
  PolicyCoverItem,
} from '@/features/motor-new/components/MotorCoverageIncludesList/PolicyCovers.utils';
import { NewMotorQuotation } from '../../types';
import { devLog } from '@/shared/utils/logger';

const BRAND = Colors.primary;

export type MotorCoverageIncludesListProps = {
  policyId?: number | string | null;
  setIsLoading?: (isLoading: boolean) => void;
  onCoversChanged?: (covers: PolicyCoverItem[]) => void;
  onQuotationChanged?: (quotation: any) => void;
  additionalDetails?: any;
  /** When false, covers are displayed only — add/remove actions are hidden. */
  allowEditCovers?: boolean;
};

function resolvePolicyId(policyId?: number | string | null): number | null {
  if (policyId == null || policyId === '') {
    return null;
  }
  const parsed = Number(policyId);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function resolvePositiveNumber(value: unknown): number | null {
  if (value == null || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function getCoverIcon(
  iconSize: number,
  styles: ReturnType<typeof createStyles>,
) {
  return (
    <View style={[styles.iconBox, styles.iconBoxBlue]}>
      <ShieldIcon size={iconSize} color={BRAND} />
    </View>
  );
}

const MotorCoverageIncludesList = (props: MotorCoverageIncludesListProps) => {
  const layoutDirection = useRTLDirection();
  const allowEditCovers = props.allowEditCovers ?? true;
  const resolvedPolicyId = resolvePolicyId(props.policyId);
  const additionalDetails = props.additionalDetails as
    | NewMotorQuotation
    | undefined;
  const firstPolicyInterest = additionalDetails?.PolicyInterests?.[0];
  const coverPremiumId =
    resolvePositiveNumber(additionalDetails?.GeneralQuotation?.DocumentID) ??
    resolvePositiveNumber(firstPolicyInterest?.DocumentID) ??
    resolvedPolicyId;
  const coverPremiumDocumentId =
    resolvePositiveNumber(firstPolicyInterest?.DocumentID) ??
    resolvePositiveNumber(additionalDetails?.GeneralQuotation?.DocumentID) ??
    resolvedPolicyId;
  const subjectSerial = 1;

  const styles = useMemo(
    () => createStyles(Colors, layoutDirection),
    [layoutDirection],
  );

  const iconSize = widthPercentage(5);
  const [covers, setCovers] = useState<PolicyCoverItem[]>([]);
  const [optionalCovers, setOptionalCovers] = useState<CoverTypeItem[]>([]);
  const [isLoadingCovers, setIsLoadingCovers] = useState(false);
  const [isLoadingOptionalCovers, setIsLoadingOptionalCovers] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const includedCovers = useMemo(() => getIncludedCovers(covers), [covers]);

  const loadPolicyCovers = useCallback(async () => {
    if (!resolvedPolicyId) {
      return;
    }

    setIsLoadingCovers(true);
    props.setIsLoading?.(true);

    try {
      const response = await LoadPolicyCovers({
        PolicyID: resolvedPolicyId,
        Serial: '1',
      });
      const mappedCovers = mapPolicyCoversResponse(response);
      setCovers(mappedCovers);
      props.onCoversChanged?.(mappedCovers);
    } catch (error) {
      devLog(error, 'LoadPolicyCovers error');
      openSnackBar('Unable to load policy covers.', false, true);
    } finally {
      setIsLoadingCovers(false);
      props.setIsLoading?.(false);
    }
  }, [props.onCoversChanged, props.setIsLoading, resolvedPolicyId]);

  useEffect(() => {
    loadPolicyCovers();
  }, [loadPolicyCovers]);

  /** Recalculate the quotation and hand the fresh premium back to the parent. */
  const refreshQuotation = async () => {
    if (!resolvedPolicyId) {
      return;
    }

    try {
      await calculateQuotation({
        DocumentID: resolvedPolicyId,
        CheckForApproval: 0,
        GetClausesOnCalcuate: 0,
      });
      const quotation = await LoadQuotation({ QuotationID: resolvedPolicyId });
      devLog(quotation, 'LoadQuotation response');
      props.onQuotationChanged?.(quotation);
    } catch (error) {
      devLog(error, 'refreshQuotation error');
    }
  };

  const handleAddCovers = async (selectedCovers: CoverTypeItem[]) => {
    if (!resolvedPolicyId || selectedCovers.length === 0) {
      return;
    }

    setIsSubmitting(true);
    props.setIsLoading?.(true);

    try {
      await Promise.all(
        selectedCovers.map(cover =>
          InsertPolicyCovers({
            policyID: resolvedPolicyId,
            coverTypeId: cover.CoverTypeID,
            serial: 1,
          }),
        ),
      );
      await refreshQuotation();
      await loadPolicyCovers();
      openSnackBar('Coverages added successfully.', true, false);
      setIsModalVisible(false);
    } catch (error) {
      devLog(error, 'InsertPolicyCovers error');
      openSnackBar('Unable to add coverage.', false, true);
    } finally {
      setIsSubmitting(false);
      props.setIsLoading?.(false);
    }
  };

  const handleDeleteCover = async (cover: PolicyCoverItem) => {
    if (!cover.id) {
      openSnackBar('Unable to remove this coverage.', false, true);
      return;
    }
    // The quotation must keep at least one cover to be recalculated.
    if (includedCovers.length <= 1) {
      openSnackBar("You can't remove cover, must be at least one cover premium", false, true);
      return;
    }

    setIsSubmitting(true);
    props.setIsLoading?.(true);

    try {
      await DeleteCoverPremium({ ID: cover.id });
      await refreshQuotation();
      await loadPolicyCovers();
      openSnackBar('Coverage removed successfully.', true, false);
    } catch (error) {
      devLog(error, 'DeleteCoverPremium error');
      openSnackBar('Unable to remove coverage.', false, true);
    } finally {
      setIsSubmitting(false);
      props.setIsLoading?.(false);
    }
  };

  const AddOptionalCoversfunction = async () => {
    setIsModalVisible(true);
    setIsLoadingOptionalCovers(true);
    setOptionalCovers([]);

    try {
      const response = await LoadCoverPremium({
        IsBasic: 1,
        DocumentId: coverPremiumDocumentId,
        SubjectSerial: subjectSerial,
      });
      setOptionalCovers((response as any)?.InterestCoverTypes ?? []);
    } catch (error) {
      devLog(error, 'LoadCoverPremium error');
      openSnackBar('Unable to load optional covers.', false, true);
    } finally {
      setIsLoadingOptionalCovers(false);
    }
  };

  return (
    <CustomColumnView style={styles.coverageContainer}>
      <TranslatedText style={styles.sectionTitle}>
        Coverage Includes
      </TranslatedText>

      {isLoadingCovers && includedCovers.length === 0 ? (
        <ActivityIndicator color="#1CB3F7" style={styles.loader} />
      ) : includedCovers.length === 0 ? (
        <TranslatedText style={styles.emptyStateText}>
          No coverage details available yet.
        </TranslatedText>
      ) : (
        includedCovers.map(item => (
          <CustomRowView
            key={`${item.id}-${item.coverTypeId}`}
            style={styles.listItem}
          >
            {getCoverIcon(iconSize, styles)}
            <View style={styles.listItemTextContainer}>
              <Text style={styles.listItemTitle}>{item.title}</Text>
              <Text style={styles.listItemDesc}>
                {item.premium.toFixed(2)}
                {item.currencyCode ? ` ${item.currencyCode}` : ''}
              </Text>
            </View>
            {allowEditCovers && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteCover(item)}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <XIcon size={widthPercentage(4.2)} color="#DC2626" />
              </TouchableOpacity>
            )}
          </CustomRowView>
        ))
      )}

      {allowEditCovers && resolvedPolicyId != null && (
        <TouchableOpacity
          style={styles.optionalButton}
          onPress={AddOptionalCoversfunction}
          activeOpacity={0.85}
        >
          <CustomRowView
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              gap: widthPercentage(2),
            }}
          >
            <PlusIcon size={widthPercentage(4)} color="#1CB3F7" />
            <TranslatedText style={styles.optionalButtonText}>
              Add Optional Covers
            </TranslatedText>
          </CustomRowView>
        </TouchableOpacity>
      )}

      {allowEditCovers && (
        <AddCoverageModal
          visible={isModalVisible}
          isRTL={layoutDirection}
          covers={optionalCovers}
          isLoading={isLoadingOptionalCovers}
          isSubmitting={isSubmitting}
          onClose={() => setIsModalVisible(false)}
          onAddCovers={handleAddCovers}
        />
      )}
    </CustomColumnView>
  );
};

export default MotorCoverageIncludesList;
