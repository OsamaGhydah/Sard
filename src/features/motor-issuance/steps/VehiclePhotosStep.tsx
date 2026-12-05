// A7 · Guided vehicle photos (packages 2, 3 and 4).
// Each side: empty → uploading (with %) → uploaded. Tap a tile to (re)take it.
import React, { useRef, useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Banner, PageTitle, Section, SummaryBar, TrText, useIssuanceStyles } from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import VehicleCamera from '../components/VehicleCamera';
import { uploadVehiclePhoto } from '../api/motorIssuance.api';
import { PHOTO_SIDES } from '../data/catalog';
import { MotorIssuance } from '../hooks/useMotorIssuance';
import { PhotoSide, UploadedFile } from '../types';

type Upload = { file: UploadedFile; pct: number; failed?: boolean };

const VehiclePhotosStep = ({ issuance }: { issuance: MotorIssuance }) => {
  const { state, update, goTo, premium } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [uploads, setUploads] = useState<Partial<Record<PhotoSide, Upload>>>({});
  const [cameraSide, setCameraSide] = useState<PhotoSide>();

  const total = PHOTO_SIDES.length;
  const done = PHOTO_SIDES.filter(s => state.photos[s.key] && !uploads[s.key]).length;
  const uploading = Object.keys(uploads).length > 0;

  // Latest photos map, so parallel uploads don't overwrite each other.
  const photosRef = useRef(state.photos);
  photosRef.current = state.photos;

  const upload = async (side: PhotoSide, file: UploadedFile) => {
    setUploads(u => ({ ...u, [side]: { file, pct: 0 } }));
    try {
      await uploadVehiclePhoto(side, file.uri, pct =>
        setUploads(u => (u[side] ? { ...u, [side]: { ...u[side]!, pct } } : u)),
      );
      photosRef.current = { ...photosRef.current, [side]: file };
      update({ photos: photosRef.current });
      setUploads(u => {
        const rest = { ...u };
        delete rest[side];
        return rest;
      });
    } catch {
      setUploads(u => ({ ...u, [side]: { file, pct: 0, failed: true } }));
    }
  };

  const firstMissing = PHOTO_SIDES.find(s => !state.photos[s.key] && !uploads[s.key])?.key ?? 'front';

  return (
    <StepScaffold
      bar={
        <SummaryBar
          price={premium}
          cta={done === total ? 'Submit for underwriting' : 'Complete the photos ({done}/{total})'}
          ctaParams={{ done: String(done), total: String(total) }}
          disabled={done !== total || uploading}
          onPress={() => goTo('underwriting')}
        />
      }
    >
      <PageTitle title="Photograph your" accent="vehicle." subtitle="All four sides in daylight, with the plate visible." />

      <Section>
        <View style={[row, styles.photoGrid]}>
          {PHOTO_SIDES.map(side => {
            const up = uploads[side.key];
            const photo = state.photos[side.key];
            const status = up ? (up.failed ? 'failed' : 'uploading') : photo ? 'done' : 'empty';
            const preview = up?.file ?? photo;
            return (
              <TouchableOpacity
                key={side.key}
                disabled={status === 'uploading'}
                style={[
                  styles.photoTile,
                  status === 'done' && styles.photoTileDone,
                  status === 'uploading' && styles.photoTileUploading,
                  status === 'failed' && { borderColor: Colors.error },
                ]}
                onPress={() =>
                  status === 'failed' && up ? upload(side.key, up.file) : setCameraSide(side.key)
                }
              >
                <View style={[styles.photoBox, status === 'done' && { backgroundColor: '#DDF0E7' }]}>
                  {preview && (
                    <Image source={{ uri: preview.uri }} style={[styles.photoImg, status !== 'done' && { opacity: 0.35 }]} />
                  )}
                  <View style={styles.photoOverlay}>
                    <BrandIcon
                      name={status === 'done' ? 'check_circle' : status === 'failed' ? 'alert_circle' : 'upload'}
                      size={24}
                      color={status === 'done' ? Colors.success : status === 'failed' ? Colors.error : Colors.secondary}
                    />
                  </View>
                </View>
                <TranslatedText style={styles.photoLabel}>{side.label}</TranslatedText>
                {status === 'done' && (
                  <TranslatedText style={[styles.photoHint, { color: Colors.success }]}>Uploaded · tap to retake</TranslatedText>
                )}
                {status === 'uploading' && (
                  <TrText style={[styles.photoHint, { color: Colors.secondary }]} params={{ pct: String(up!.pct) }}>
                    {'Uploading… {pct}%'}
                  </TrText>
                )}
                {status === 'failed' && (
                  <TranslatedText style={[styles.photoHint, { color: Colors.error }]}>Upload failed · tap to retry</TranslatedText>
                )}
                {status === 'empty' && <TranslatedText style={styles.photoHint}>Tap to take photo</TranslatedText>}
                {status === 'uploading' && (
                  <View style={[styles.progressTrack, { alignSelf: 'stretch', marginTop: 6, marginBottom: 0 }]}>
                    <View style={[styles.progressFill, { width: `${up!.pct}%`, backgroundColor: Colors.secondary }]} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </Section>

      <Banner tone="info" icon="info" text="You can take the photos directly with the guided camera, or upload them from your gallery." />

      <TouchableOpacity onPress={() => setCameraSide(firstMissing)} style={{ alignSelf: 'center', marginTop: 4 }}>
        <TranslatedText style={[styles.linkText, align]}>
          {done === 0 ? 'Start the guided camera' : 'Open the guided camera'}
        </TranslatedText>
      </TouchableOpacity>

      <VehicleCamera
        visible={!!cameraSide}
        initialSide={cameraSide ?? 'front'}
        taken={{ ...state.photos, ...uploads }}
        onCapture={upload}
        onClose={() => setCameraSide(undefined)}
      />
    </StepScaffold>
  );
};

export default VehiclePhotosStep;
