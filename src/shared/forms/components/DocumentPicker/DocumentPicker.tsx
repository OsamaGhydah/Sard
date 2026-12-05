import {
  TouchableOpacity,
  Text,
  View,
  Modal,
  Animated,
  PanResponder,
} from 'react-native';
import { createStyles, modalOptionsFontSize } from '@/shared/forms/components/DocumentPicker/DocumentPicker.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useMemo } from 'react';
import CameraIcon from '@/assets/SVGs/CameraIcon';
import GallaryIcon from '@/assets/SVGs/GallaryIcon';
import FileIcon from '@/assets/SVGs/FileIcon';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import PrimaryButton from '@/shared/ui/PrimaryButton/PrimaryButton';
import useColors from '@/shared/hooks/useColors';
import { useCustomDocumentPicker } from '@/shared/forms/components/DocumentPicker/useDocumentPicker';
import { DocumentPickerPropsType } from '@/shared/forms/components/DocumentPicker/DocumentPicker.types';
import FileSlider from '@/shared/forms/components/FileSlider/FileSlider';
import { heightPercentage } from '@/shared/utils/dimensions';

export default function DocumentPicker(props: DocumentPickerPropsType) {
  const {
    checkDocumentOptions,
    handleDocumentSelection,
    openGallary,
    openCamera,
    showActionsBtns,
    fileResponses,
    setShowActionsBtns,
    removeFile,
    handleDownload,
    handlePreview,
  } = useCustomDocumentPicker(props);

  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const panY = useMemo(() => new Animated.Value(0), []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 10,
        onPanResponderMove: (_, g) => {
          if (g.dy > 0) panY.setValue(g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > 120) {
            setShowActionsBtns(false);
            panY.setValue(0);
          } else {
            Animated.spring(panY, { toValue: 0, useNativeDriver: true }).start();
          }
        },
      }),
    [],
  );

  const isMultiple = !!props.multiple;
  const enableGallary = props.enableGallaryAccess ?? true;
  const enableCamera = props.enableTakePhotos ?? true;

  return (
    <View style={styles.mainContainer}>
      {/* ── Title ── */}
      <CustomRowView style={styles.topView}>
        <TranslatedText style={styles.title}>{props.title}</TranslatedText>
      </CustomRowView>

      <View style={styles.infoView}>
        <View style={styles.buttonsContainer}>

          {fileResponses.length > 0 ? (
            <View>
              {/* ── File slider (replaces the manual map + CustomFlatList) ── */}
              <View style={{
                width: '100%',
                minHeight: heightPercentage(15),
              }}>
                <FileSlider
                  files={fileResponses}
                  Colors={Colors}
                  hideEyeIcon={props.hideEyeIcon}
                  hideDownloadIcon={props.hideDownloadIcon}
                  hideCancelIcon={props.hideCancelIcon}
                  disabled={props.disabled}
                  onPreview={handlePreview}
                  onDownload={handleDownload}
                  onRemove={removeFile}
                  onCancelAttachment={props.onCancelAttacment}
                />
              </View>

              {/* ── "Add More" button for multiple mode ── */}
              {isMultiple && !props.disabled && (
                <PrimaryButton
                  onPress={checkDocumentOptions}
                  name="Add More Files"
                  style={styles.addMoreButton}
                />
              )}
            </View>
          ) : props.disabled ? null : (
            <PrimaryButton
              style={styles.addMoreButton}
              disabled={props.disabled}
              onPress={checkDocumentOptions}
              name={props.buttonText ?? (isMultiple ? 'Select Files' : 'Select File')}
            />
          )}
        </View>

        {/* ── Bottom-sheet modal ── */}
        {showActionsBtns && (
          <Modal
            visible={showActionsBtns}
            transparent
            animationType="fade"
            onRequestClose={() => setShowActionsBtns(false)}
          >
            <View style={styles.modalBackdrop}>
              <Animated.View
                style={[
                  styles.modalContainer,
                  { transform: [{ translateY: panY }] },
                ]}
                {...panResponder.panHandlers}
              >
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setShowActionsBtns(false)}
                >
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>

                <TranslatedText style={styles.modalTitle}>Select File Source</TranslatedText>

                <View style={styles.actionsRow}>
                  {enableGallary && (
                    <TouchableOpacity style={styles.actionBtn} onPress={openGallary}>
                      <GallaryIcon color={Colors.primary} size={modalOptionsFontSize + 4} />
                      <TranslatedText style={styles.actionText}>Gallery</TranslatedText>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity style={styles.actionBtn} onPress={handleDocumentSelection}>
                    <FileIcon color={Colors.primary} size={modalOptionsFontSize + 4} />
                    <TranslatedText style={styles.actionText}>Files</TranslatedText>
                  </TouchableOpacity>

                  {enableCamera && (
                    <TouchableOpacity style={styles.actionBtn} onPress={openCamera}>
                      <CameraIcon color={Colors.primary} size={modalOptionsFontSize + 4} />
                      <TranslatedText style={styles.actionText}>Camera</TranslatedText>
                    </TouchableOpacity>
                  )}
                </View>
              </Animated.View>
            </View>
          </Modal>
        )}
      </View>
    </View>
  );
}
