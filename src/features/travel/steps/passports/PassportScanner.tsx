import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { readPassport } from '@/features/travel/api/travelMock.api';
import type { PassportData, Traveller } from '@/features/travel/types';

// Full-screen passport scanner. The camera preview is a placeholder: the
// scan is simulated by readPassport() (test data) and captures by itself.
// TODO: plug a real camera + MRZ reader (react-native-vision-camera).
const PassportScanner = ({
  traveller,
  onClose,
  onResult,
  onManual,
}: {
  traveller: Traveller | null;
  onClose: () => void;
  onResult: (p: PassportData) => void;
  onManual: () => void;
}) => {
  const [reading, setReading] = useState(false);

  useEffect(() => {
    if (!traveller) return;
    let alive = true;
    setReading(true);
    readPassport(traveller.nid).then(p => alive && onResult(p));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traveller?.key]);

  const fromGallery = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    if (res.didCancel || !traveller) return;
    onResult(await readPassport(traveller.nid));
  };

  return (
    <Modal visible={!!traveller} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} hitSlop={10} style={styles.close}>
            <BrandIcon name="x_circle" size={widthPercentage(6)} color="#FFFFFF" />
          </TouchableOpacity>
          <TranslatedText style={styles.headerTitle}>
            {`Scan passport · ${traveller?.fullName?.split(' ')[0] ?? ''}`}
          </TranslatedText>
          <View style={styles.close} />
        </View>

        <View style={styles.body}>
          <View style={styles.frame}>
            <View style={styles.photo} />
            <View style={styles.lines}>
              {[70, 55, 62].map(w => (
                <View key={w} style={[styles.line, { width: `${w}%` }]} />
              ))}
            </View>
            <View style={styles.mrz}>
              <View style={styles.mrzLine} />
              <View style={styles.mrzLine} />
            </View>
            {[styles.cTL, styles.cTR, styles.cBL, styles.cBR].map((c, i) => (
              <View key={i} style={[styles.corner, c]} />
            ))}
          </View>
          <TranslatedText style={styles.hint}>
            Place the data page inside the frame and make sure the two lines at the bottom are clearly visible
          </TranslatedText>
        </View>

        <View style={styles.footer}>
          {reading && (
            <View style={styles.reading}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <TranslatedText style={styles.readingText}>Reading… capturing automatically</TranslatedText>
            </View>
          )}
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.btn} onPress={fromGallery}>
              <TranslatedText style={styles.btnText}>Choose from gallery</TranslatedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={onManual}>
              <TranslatedText style={styles.btnText}>Manual entry</TranslatedText>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const FRAME_W = widthPercentage(84);
const CORNER = widthPercentage(6);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0E1620' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: widthPercentage(4),
    paddingVertical: heightPercentage(1.5),
  },
  close: { width: widthPercentage(8) },
  headerTitle: { color: '#FFFFFF', fontSize: widthPercentage(4), fontWeight: '700' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: FRAME_W,
    height: FRAME_W * 0.7,
    borderRadius: widthPercentage(3),
    backgroundColor: 'rgba(255,255,255,0.08)',
    padding: widthPercentage(4),
    flexDirection: 'row',
    gap: widthPercentage(4),
  },
  photo: { width: '28%', height: '55%', borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.18)' },
  lines: { flex: 1, gap: heightPercentage(1), paddingTop: heightPercentage(0.5) },
  line: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.18)' },
  mrz: {
    position: 'absolute',
    left: widthPercentage(4),
    right: widthPercentage(4),
    bottom: widthPercentage(4),
    borderWidth: 1.5,
    borderColor: brandColors.accentLight,
    borderStyle: 'dashed',
    borderRadius: 6,
    padding: widthPercentage(2),
    gap: 6,
  },
  mrzLine: { height: 6, borderRadius: 3, backgroundColor: 'rgba(90,168,230,0.55)' },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: '#FFFFFF' },
  cTL: { top: -4, left: -4, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  cTR: { top: -4, right: -4, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  cBL: { bottom: -4, left: -4, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  cBR: { bottom: -4, right: -4, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  hint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: widthPercentage(3.3),
    textAlign: 'center',
    marginTop: heightPercentage(3),
    paddingHorizontal: widthPercentage(10),
  },
  footer: { paddingHorizontal: widthPercentage(5), paddingBottom: heightPercentage(3), gap: heightPercentage(2) },
  reading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: widthPercentage(2) },
  readingText: { color: '#FFFFFF', fontSize: widthPercentage(3.3) },
  buttons: { flexDirection: 'row', gap: widthPercentage(3) },
  btn: {
    flex: 1,
    height: heightPercentage(6),
    borderRadius: widthPercentage(3),
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#FFFFFF', fontSize: widthPercentage(3.5), fontWeight: '700' },
});

export default PassportScanner;
