import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import EyeIcon from '@/assets/SVGs/EyeIcon';
import DownloadIcon from '@/assets/SVGs/DownloadIcon';
import { Card } from '@/shared/ui';
import { outsideMargin } from '@/shared/theme/globalStyles';

type FileSliderItemProps = {
  file: any;
  index: number;
  Colors: any;
  width: number;
  hideEyeIcon?: boolean;
  hideDownloadIcon?: boolean;
  hideCancelIcon?: boolean;
  disabled?: boolean;
  onPreview: (file: any) => void;
  onDownload: (file: any) => void;
  onRemove: (index: number) => void;
  onCancelAttachment?: (file: any) => void;
};

const ICON_SIZE = widthPercentage(5);

export default function FileSliderItem({
  file,
  index,
  Colors,
  width,
  hideEyeIcon,
  hideDownloadIcon,
  hideCancelIcon,
  disabled,
  onPreview,
  onDownload,
  onRemove,
  onCancelAttachment,
}: FileSliderItemProps) {
  const sizeKB = file?.size ? (file.size / 1024).toFixed(0) + ' KB' : '';
  const date = file?.date
    ? new Date(file.date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    : '';
  const isPdf = file?.type?.includes('pdf');

  const styles = createStyles(Colors, width);

  return (
    <View style={{ width: widthPercentage(85), alignSelf: 'center' }}>
      <Card style={styles.card}>
        {/* File type badge */}
        <View style={styles.badgeContainer}>
          {isPdf ? (
            <View style={styles.pdfBadge}>
              <Text style={styles.pdfText}>PDF</Text>
            </View>
          ) : (
            <View style={styles.imgBadge}>
              <Text style={styles.imgText}>IMG</Text>
            </View>
          )}
        </View>

        {/* File info */}
        <View style={styles.fileInfo}>
          <Text numberOfLines={1} style={styles.fileName}>
            {file?.name ?? 'Unknown file'}
          </Text>
          <Text style={styles.fileMeta}>
            {[sizeKB, date].filter(Boolean).join(' , ')}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          {!hideEyeIcon && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onPreview(file)}
              disabled={disabled}
            >
              <EyeIcon color={Colors.primary} size={ICON_SIZE} />
            </TouchableOpacity>
          )}

          {!hideDownloadIcon && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onDownload(file)}
              disabled={file?.source === 'device'}
            >
              <DownloadIcon color={Colors.primary} size={ICON_SIZE} />
            </TouchableOpacity>
          )}

          {!hideCancelIcon && (
            <TouchableOpacity
              style={styles.actionBtn}
              disabled={disabled}
              onPress={async () => {
                await onCancelAttachment?.(file);
                onRemove(index);
              }}
            >
              <Text style={[styles.deleteIcon, { color: Colors.error ?? '#E53E3E' }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    </View>
  );
}

function createStyles(Colors: any, width: number) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.white ?? '#fff',
      borderRadius: widthPercentage(3),
      paddingHorizontal: widthPercentage(4),
      paddingVertical: outsideMargin,
      gap: widthPercentage(3),
      minWidth: widthPercentage(80),
      marginVertical: outsideMargin,
      alignSelf: 'center',
      alignContent: 'center',
      justifyContent: 'center',


    },
    badgeContainer: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    pdfBadge: {
      backgroundColor: '#E53E3E',
      borderRadius: 6,
      paddingHorizontal: widthPercentage(2),
      paddingVertical: heightPercentage(0.5),
    },
    pdfText: {
      color: '#fff',
      fontWeight: '700',
      fontSize: widthPercentage(3),
    },
    imgBadge: {
      backgroundColor: Colors.primary ?? '#3182CE',
      borderRadius: 6,
      paddingHorizontal: widthPercentage(2),
      paddingVertical: heightPercentage(0.5),
    },
    imgText: {
      color: '#fff',
      fontWeight: '700',
      fontSize: widthPercentage(3),
    },
    fileInfo: {
      flex: 1,
      justifyContent: 'center',
      gap: heightPercentage(0.3),
    },
    fileName: {
      fontSize: widthPercentage(3.5),
      fontWeight: '600',
      color: Colors.text ?? '#1A202C',
    },
    fileMeta: {
      fontSize: widthPercentage(3),
      color: Colors.gray ?? '#718096',
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: widthPercentage(2),
    },
    actionBtn: {
      padding: widthPercentage(1.5),
    },
    deleteIcon: {
      fontSize: widthPercentage(4),
      fontWeight: '600',
    },
  });
}
