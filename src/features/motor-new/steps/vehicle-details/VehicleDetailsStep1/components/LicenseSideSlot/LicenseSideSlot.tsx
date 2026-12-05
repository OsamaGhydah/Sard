import React, { useMemo } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import {
  borderRadius,
  mainpadding,
  outsideMargin,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Icons, IconRoutes } from '@/assets/SVGs/IconMapper';
import { LicenseSideSlotFile } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/VehicleDetailsStep1.types';

type Props = {
  title: string;
  helperText: string;
  actionLabel: string;
  file: LicenseSideSlotFile | null;
  onAction: () => void;
  onRemove: () => void;
  disabled?: boolean;
};

const CameraIconCmp: any = Icons[IconRoutes.CameraIcon];

export default function LicenseSideSlot(props: Props) {
  const { title, helperText, actionLabel, file, onAction, onRemove, disabled } =
    props;

  const filled = !!file?.uri;

  const containerStyle = useMemo(
    () => [
      styles.container,
      filled ? styles.containerFilled : styles.containerEmpty,
      disabled && { opacity: 0.6 },
    ],
    [filled, disabled],
  );

  return (
    <View style={containerStyle}>
      <TouchableOpacity
        style={styles.thumbnailWrapper}
        onPress={onAction}
        disabled={disabled}
        activeOpacity={0.7}
      >
        {filled ? (
          <Image
            source={{ uri: file!.uri }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholder}>
            {!!CameraIconCmp && (
              <CameraIconCmp
                size={widthPercentage(6) + heightPercentage(2)}
                color={Colors.primary}
              />
            )}
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.body}>
        <TranslatedText style={styles.title}>{title}</TranslatedText>
        <TranslatedText style={styles.helper}>
          {filled ? file?.name || 'Image added' : helperText}
        </TranslatedText>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.primaryActionBtn]}
            onPress={onAction}
            disabled={disabled}
            activeOpacity={0.8}
          >
            <TranslatedText style={styles.primaryActionText}>
              {filled ? 'Replace' : actionLabel}
            </TranslatedText>
          </TouchableOpacity>

          {filled && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.removeBtn]}
              onPress={onRemove}
              disabled={disabled}
              activeOpacity={0.8}
            >
              <TranslatedText style={styles.removeText}>Remove</TranslatedText>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const THUMB_SIZE = widthPercentage(22);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: borderRadius,
    borderWidth: widthPercentage(0.3),
    paddingVertical: outsideMargin * 0.8,
    paddingHorizontal: mainpadding * 0.6,
    marginBottom: outsideMargin,
  },
  containerEmpty: {
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  containerFilled: {
    borderColor: Colors.primary,
    borderStyle: 'solid',
  },
  thumbnailWrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: borderRadius * 0.7,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1CB3F71A',
  },
  body: {
    flex: 1,
    paddingHorizontal: mainpadding * 0.5,
    justifyContent: 'center',
  },
  title: {
    fontSize: textSize,
    color: Colors.black,
    fontWeight: '600',
    marginBottom: heightPercentage(0.3),
  },
  helper: {
    fontSize: smallTextSize,
    color: Colors.darkTernary,
    marginBottom: heightPercentage(0.8),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actionBtn: {
    paddingHorizontal: mainpadding * 0.6,
    paddingVertical: heightPercentage(0.6),
    borderRadius: widthPercentage(1) + heightPercentage(1),
    marginRight: widthPercentage(2),
  },
  primaryActionBtn: {
    backgroundColor: Colors.primary,
  },
  primaryActionText: {
    color: Colors.white,
    fontSize: smallTextSize,
    fontWeight: '600',
  },
  removeBtn: {
    backgroundColor: 'transparent',
    borderWidth: widthPercentage(0.3),
    borderColor: Colors.danger,
  },
  removeText: {
    color: Colors.danger,
    fontSize: smallTextSize,
    fontWeight: '600',
  },
});
