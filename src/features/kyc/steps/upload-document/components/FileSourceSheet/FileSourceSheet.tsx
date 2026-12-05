import React, { useMemo } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useColors from '@/shared/hooks/useColors';
import CameraIcon from '@/assets/SVGs/CameraIcon';
import GallaryIcon from '@/assets/SVGs/GallaryIcon';
import FileIcon from '@/assets/SVGs/FileIcon';
import {
  createStyles,
  modalOptionsFontSize,
} from '@/shared/forms/components/DocumentPicker/DocumentPicker.styles';

export type FileSource = 'gallery' | 'files' | 'camera';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (source: FileSource) => void;
}

// Same "Select File Source" sheet as the shared DocumentPicker (its styles
// and icons are reused), driven by this step's own Upload button.
export default function FileSourceSheet({ visible, onClose, onSelect }: Props) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const iconSize = modalOptionsFontSize + 4;
  const { bottom } = useSafeAreaInsets();

  const options = [
    { source: 'gallery' as const, label: 'Gallery', Icon: GallaryIcon },
    { source: 'files' as const, label: 'Files', Icon: FileIcon },
    { source: 'camera' as const, label: 'Camera', Icon: CameraIcon },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      // Cover the whole screen (edge-to-edge) so the sheet sits on the bottom.
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={styles.modalBackdrop}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.modalContainer, { paddingBottom: bottom + 24 }]}
        >
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          <TranslatedText style={styles.modalTitle}>
            Select File Source
          </TranslatedText>

          <View style={styles.actionsRow}>
            {options.map(({ source, label, Icon }) => (
              <TouchableOpacity
                key={source}
                style={styles.actionBtn}
                onPress={() => onSelect(source)}
              >
                <Icon color={Colors.primary} size={iconSize} />
                <TranslatedText style={styles.actionText}>{label}</TranslatedText>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
