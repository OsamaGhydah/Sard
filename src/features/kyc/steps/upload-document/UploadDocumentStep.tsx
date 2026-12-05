import React, { useMemo, useState } from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';
import { CustomText, PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import TrashIcon from '@/assets/SVGs/TrashIcon';
import CustomFileIcon from '@/assets/SVGs/CustomFileIcon';
import { widthPercentage } from '@/shared/utils/dimensions';
import { StepProps, UploadedDocument } from '@/features/kyc/steps/upload-document/UploadDocumentStep.types';
import { createStyles } from '@/features/kyc/steps/upload-document/UploadDocumentStep.styles';
import { useUploadDocument } from '@/features/kyc/steps/upload-document/useUploadDocumentStep';
import FileSourceSheet from '@/features/kyc/steps/upload-document/components/FileSourceSheet/FileSourceSheet';

const DOCUMENTS_PER_PAGE = 3;
const ICON_SIZE = widthPercentage(4.5);

const CARD_GAP = widthPercentage(3);

// Full width for a single page; otherwise leave room for the next card.
const getCardWidth = (width: number, count: number) =>
  count > DOCUMENTS_PER_PAGE ? width * 0.9 : width;

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function UploadDocumentStep(props: StepProps) {
  const {
    formKey,
    formRef,
    formControls,
    onSubmit,
    openSourceSheet,
    onContinue,
    extraFunctions,
    documents,
    isSourceSheetOpen,
    closeSourceSheet,
    onSelectSource,
    onDeleteDocument,
  } = useUploadDocument({ props });
  const styles = useMemo(() => createStyles(Colors), []);
  const [pageWidth, setPageWidth] = useState(0);
  const [activePage, setActivePage] = useState(0);

  const cardWidth = getCardWidth(pageWidth, documents.length);

  const pages = useMemo(() => {
    const result: UploadedDocument[][] = [];
    for (let i = 0; i < documents.length; i += DOCUMENTS_PER_PAGE) {
      result.push(documents.slice(i, i + DOCUMENTS_PER_PAGE));
    }
    return result;
  }, [documents]);

  const renderDocument = (document: UploadedDocument, index: number) => (
    <View
      key={`${document.file.name}-${index}`}
      style={[
        styles.documentRow,
        index % DOCUMENTS_PER_PAGE > 0 && styles.documentRowDivider,
      ]}
    >
      <CustomFileIcon size={widthPercentage(8)} color={Colors.red} />
      <View style={styles.documentInfo}>
        {/* File names and dates are data, so they are not translated. */}
        <CustomText style={styles.documentName} numberOfLines={1}>
          {document.file.name}
        </CustomText>
        <CustomText style={styles.documentMeta}>
          {`${formatSize(document.file.size)} . ${formatDate(document.addedOn)}`}
        </CustomText>
      </View>
      <TouchableOpacity
        style={styles.documentAction}
        onPress={() => onDeleteDocument(index)}
      >
        <TrashIcon size={ICON_SIZE} color={Colors.red} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <TranslatedText style={styles.cardTitle}>
          Select Document Type
        </TranslatedText>
        <DynamicFormBuilder
          formikRef={formRef}
          controlsFields={formControls}
          onSubmitPrimaryButton={onSubmit}
          submitBtnLabelPrimaryButton={'submit'}
          showSecondaryButton={false}
          stylePrimaryButton={{ display: 'none' }}
          formKey={formKey}
          useRowForm={true}
          extraFunctions={extraFunctions}
          mainContainer={styles.fieldMainContainer}
        />
        <PrimaryButton
          name="Upload"
          style={styles.primaryButton}
          onPress={openSourceSheet}
        />
      </View>

      <View onLayout={e => setPageWidth(e.nativeEvent.layout.width)}>
        {pages.length === 0 ? (
          <View style={styles.card}>
            <TranslatedText style={styles.cardTitle}>Documents</TranslatedText>
            <TranslatedText style={styles.emptyText}>
              No documents uploaded yet.
            </TranslatedText>
          </View>
        ) : (
          // One card per page; with several pages the next card peeks in.
          <FlatList
            data={pages}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={cardWidth + CARD_GAP}
            decelerationRate="fast"
            keyExtractor={(_, index) => String(index)}
            ItemSeparatorComponent={() => <View style={{ width: CARD_GAP }} />}
            onMomentumScrollEnd={e =>
              setActivePage(
                Math.round(
                  e.nativeEvent.contentOffset.x / (cardWidth + CARD_GAP),
                ),
              )
            }
            renderItem={({ item, index: pageIndex }) => (
              <View style={[styles.card, { width: cardWidth }]}>
                <TranslatedText style={styles.cardTitle}>
                  Documents
                </TranslatedText>
                {item.map((document, i) =>
                  renderDocument(document, pageIndex * DOCUMENTS_PER_PAGE + i),
                )}
              </View>
            )}
          />
        )}
      </View>

      {pages.length > 1 && (
        <View style={styles.dots}>
          {pages.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === activePage && styles.dotActive]}
            />
          ))}
        </View>
      )}

      <FileSourceSheet
        visible={isSourceSheetOpen}
        onClose={closeSourceSheet}
        onSelect={onSelectSource}
      />

      <View style={styles.footer}>
        <PrimaryButton
          name="Continue"
          style={styles.primaryButton}
          onPress={onContinue}
        />
        <PrimaryButton
          name="Back"
          textStyle={{ color: Colors.black }}
          style={styles.secondaryButton}
          onPress={() => {
            props.setUserData?.({});
            props.backFunc?.();
          }}
        />
      </View>
    </View>
  );
}
