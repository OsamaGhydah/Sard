import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import { widthPercentage } from '@/shared/utils/dimensions';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import XIcon from '@/assets/SVGs/XIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CoverTypeItem, getCoverTypeTitle } from '@/features/motor-new/components/MotorCoverageIncludesList/PolicyCovers.utils';
import { createModalStyles } from '@/features/motor-new/components/MotorCoverageIncludesList/AddCoverageModal.styles';

type Props = {
  visible: boolean;
  isRTL: boolean;
  covers: CoverTypeItem[];
  isLoading: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onAddCovers: (covers: CoverTypeItem[]) => void;
};

export default function AddCoverageModal({
  visible,
  isRTL,
  covers,
  isLoading,
  isSubmitting,
  onClose,
  onAddCovers,
}: Props) {
  const styles = useMemo(() => createModalStyles(isRTL), [isRTL]);
  const [selectedCoverIds, setSelectedCoverIds] = useState<number[]>([]);

  useEffect(() => {
    if (!visible) {
      setSelectedCoverIds([]);
    }
  }, [visible]);

  const selectedCovers = covers.filter(cover =>
    selectedCoverIds.includes(cover.CoverTypeID),
  );

  const toggleCover = (coverTypeId: number) => {
    setSelectedCoverIds(currentIds =>
      currentIds.includes(coverTypeId)
        ? currentIds.filter(id => id !== coverTypeId)
        : [...currentIds, coverTypeId],
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        // Ignore the Android back press while the cover APIs are running so the
        // modal can't be dismissed mid-request.
        if (!isSubmitting) onClose();
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <TranslatedText style={styles.title}>
                Add Additional Coverage
              </TranslatedText>
              <TranslatedText style={styles.subtitle}>
                Select additional coverage to enhance your protection
              </TranslatedText>
            </View>
            <Pressable
              style={styles.closeButton}
              onPress={onClose}
              disabled={isSubmitting}
            >
              <XIcon size={widthPercentage(4.5)} color="#6B7280" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {isLoading ? (
              <ActivityIndicator
                color="#1CB3F7"
                size="large"
                style={styles.loader}
              />
            ) : covers.length === 0 ? (
              <TranslatedText style={styles.emptyText}>
                No additional coverage available right now.
              </TranslatedText>
            ) : (
              covers.map(cover => {
                const isSelected = selectedCoverIds.includes(cover.CoverTypeID);
                return (
                  <Pressable
                    key={cover.CoverTypeID}
                    style={[
                      styles.coverCard,
                      isSelected && styles.coverCardSelected,
                    ]}
                    onPress={() => toggleCover(cover.CoverTypeID)}
                    disabled={isSubmitting}
                  >
                    <View style={styles.coverRow}>
                      <View style={styles.iconBox}>
                        <ShieldIcon
                          size={widthPercentage(5)}
                          color="#1CB3F7"
                        />
                      </View>
                      <View style={styles.coverTextContainer}>
                        <Text style={styles.coverTitle}>
                          {getCoverTypeTitle(cover)}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          {!isLoading && (
            <PrimaryButton
              name={`Add Selected Covers (${selectedCovers.length})`}
              style={styles.addButton}
              textStyle={styles.addButtonText}
              disabled={isSubmitting || selectedCovers.length === 0}
              loading={isSubmitting}
              onPress={() => onAddCovers(selectedCovers)}
            />
          )}

          {isSubmitting && (
            <View style={styles.submittingOverlay}>
              <ActivityIndicator color="#1CB3F7" size="large" />
              <TranslatedText style={styles.submittingText}>
                Adding coverage and recalculating your premium...
              </TranslatedText>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
