// A7 · Guided vehicle camera: one dashed frame, one side at a time
// (front → rear → right → left). "Auto" moves to the next missing side after
// each shot and closes when all four are taken.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { PHOTO_SIDES } from '../data/catalog';
import { PhotoSide, UploadedFile } from '../types';
import { TrText } from './IssuanceUI';
import { pickFromLibrary } from './pickFile';

const SHORT: Record<PhotoSide, string> = { front: 'Front', back: 'Rear', right: 'Right', left: 'Left' };

type Props = {
  visible: boolean;
  initialSide: PhotoSide;
  taken: Partial<Record<PhotoSide, unknown>>;
  onCapture: (side: PhotoSide, file: UploadedFile) => void;
  onClose: () => void;
};

const VehicleCamera = ({ visible, initialSide, taken, onCapture, onClose }: Props) => {
  const isRTL = useRTLDirection() as boolean;
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const cameraRef = useRef<Camera>(null);
  const [side, setSide] = useState<PhotoSide>(initialSide);
  const [auto, setAuto] = useState(true);
  const [shooting, setShooting] = useState(false);
  // Sides captured in this session (parent state updates after the upload).
  const [shot, setShot] = useState<Partial<Record<PhotoSide, true>>>({});

  useEffect(() => {
    if (!visible) return;
    setSide(initialSide);
    setShot({});
    if (!hasPermission) requestPermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, initialSide]);

  const index = PHOTO_SIDES.findIndex(s => s.key === side);
  const sideLabel = PHOTO_SIDES[index].label;
  const isDone = (k: PhotoSide) => !!taken[k] || !!shot[k];

  const afterCapture = (file: UploadedFile) => {
    onCapture(side, file);
    const nowDone = { ...shot, [side]: true as const };
    setShot(nowDone);
    if (!auto) return;
    const next = PHOTO_SIDES.find(s => s.key !== side && !taken[s.key] && !nowDone[s.key]);
    if (next) setSide(next.key);
    else onClose();
  };

  const capture = async () => {
    if (!cameraRef.current || shooting) return;
    setShooting(true);
    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      afterCapture({ uri: `file://${photo.path}`, name: `${side}.jpg` });
    } finally {
      setShooting(false);
    }
  };

  const fromGallery = async () => {
    const file = await pickFromLibrary();
    if (file) afterCapture({ ...file, name: `${side}.jpg` });
  };

  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        {/* Camera behind everything; the frame is drawn on top. */}
        {hasPermission && device && (
          <Camera ref={cameraRef} style={StyleSheet.absoluteFill} device={device} isActive={visible} photo />
        )}

        <View style={[styles.header, row]}>
          <TouchableOpacity onPress={onClose} hitSlop={10} style={styles.headerBtn}>
            <BrandIcon name="x_circle" size={widthPercentage(6.5)} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={[row, { alignItems: 'center', gap: 6 }]}>
            <TranslatedText style={styles.title}>{sideLabel}</TranslatedText>
            <Text style={styles.title}>{`· ${index + 1}/${PHOTO_SIDES.length}`}</Text>
          </View>
          <TouchableOpacity onPress={() => setAuto(a => !a)} hitSlop={10} style={styles.headerBtn}>
            <TranslatedText style={[styles.auto, !auto && styles.autoOff]}>Auto</TranslatedText>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {!hasPermission ? (
            <View style={styles.permission}>
              <TranslatedText style={styles.hint}>We need camera access to photograph your vehicle.</TranslatedText>
              <TouchableOpacity style={styles.permBtn} onPress={() => Linking.openSettings()}>
                <TranslatedText style={styles.permBtnText}>Open settings</TranslatedText>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.frame} />
              <TranslatedText style={styles.hint}>
                Stand about 3 metres away and fit the whole vehicle in the frame.
              </TranslatedText>
            </>
          )}
        </View>

        <View style={styles.footer}>
          <View style={[row, styles.chips]}>
            {PHOTO_SIDES.map(s => {
              const active = s.key === side;
              const done = isDone(s.key);
              return (
                <TouchableOpacity
                  key={s.key}
                  onPress={() => setSide(s.key)}
                  style={[row, styles.chip, done && styles.chipDone, active && styles.chipActive]}
                >
                  <View style={[styles.dot, { backgroundColor: active ? '#FFFFFF' : done ? brandColors.success : '#8A9AAB' }]} />
                  <TranslatedText style={styles.chipText}>{SHORT[s.key]}</TranslatedText>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[row, styles.controls]}>
            <TouchableOpacity style={styles.sideBtn} onPress={fromGallery}>
              <BrandIcon name="upload" size={widthPercentage(6)} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.shutter}
              onPress={capture}
              disabled={!hasPermission || !device || shooting}
              accessibilityLabel="Take photo"
            >
              {shooting ? <ActivityIndicator color={brandColors.brandBlue} /> : <View style={styles.shutterInner} />}
            </TouchableOpacity>
            <View style={styles.sideBtn}>
              {isDone(side) && (
                <TrText style={styles.retake}>Retake</TrText>
              )}
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const FRAME_W = widthPercentage(86);
const SHUTTER = widthPercentage(18);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0E1620' },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: widthPercentage(4),
    paddingVertical: heightPercentage(1.5),
  },
  headerBtn: { minWidth: widthPercentage(10), alignItems: 'center' },
  title: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
  auto: { color: brandColors.accentLight, fontSize: widthPercentage(3.4), fontWeight: '700' },
  autoOff: { color: 'rgba(255,255,255,0.5)', textDecorationLine: 'line-through' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: FRAME_W,
    height: FRAME_W * 0.62,
    borderRadius: widthPercentage(4),
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: brandColors.brandBlue,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  hint: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: widthPercentage(3.4),
    textAlign: 'center',
    marginTop: heightPercentage(2),
    paddingHorizontal: widthPercentage(10),
  },
  permission: { alignItems: 'center', gap: heightPercentage(2) },
  permBtn: { backgroundColor: brandColors.brandBlue, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  permBtnText: { color: '#FFFFFF', fontWeight: '700' },
  footer: { paddingBottom: heightPercentage(3), gap: heightPercentage(2.5) },
  chips: { justifyContent: 'center', gap: 6 },
  chip: {
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  chipDone: { backgroundColor: 'rgba(29,158,117,0.25)' },
  chipActive: { backgroundColor: brandColors.brandBlue },
  dot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { color: '#FFFFFF', fontSize: widthPercentage(3), fontWeight: '700' },
  controls: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: widthPercentage(10) },
  sideBtn: { width: widthPercentage(14), height: widthPercentage(14), alignItems: 'center', justifyContent: 'center' },
  shutter: {
    width: SHUTTER,
    height: SHUTTER,
    borderRadius: SHUTTER / 2,
    borderWidth: 4,
    borderColor: brandColors.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  shutterInner: { width: SHUTTER * 0.78, height: SHUTTER * 0.78, borderRadius: SHUTTER, backgroundColor: '#FFFFFF' },
  retake: { color: 'rgba(255,255,255,0.75)', fontSize: widthPercentage(3), textAlign: 'center' },
});

export default VehicleCamera;
