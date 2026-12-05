import React from 'react';
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import { pick, types } from '@react-native-documents/picker';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { CLAIMS_TEST_DATA } from '@/testData';
import { Card, IconTile, Note, SectionTitle, useDir } from '@/features/claims/components/ClaimsUI';
import { uploadClaimFile } from '@/features/claims/api/claimsMock.api';
import type { ClaimAttachment, ClaimDocType } from '@/features/claims/types';
import { coverOfData, NewClaimStepProps } from '../useNewClaim';

let seed = 0;
const sizeLabel = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);

// Step 4: the documents the cover asks for. At least one is required.
// Photos come from the camera, files from the document picker; the upload
// itself is simulated (uploadClaimFile).
const DocumentsStep = ({ data, update }: NewClaimStepProps) => {
  const { row, align } = useDir();
  const cover = coverOfData(data);
  const docs = cover?.documents ?? [];
  const uploaded = data.attachments.filter(a => a.progress === 100).length;

  const patchFile = (id: string, p: Partial<ClaimAttachment>) =>
    update(d => ({ attachments: d.attachments.map(a => (a.id === id ? { ...a, ...p } : a)) }));

  const addFile = async (doc: ClaimDocType, name: string, bytes?: number | null) => {
    const sizeKb = Math.max(1, Math.round((bytes ?? 0) / 1024));
    if (sizeKb > CLAIMS_TEST_DATA.maxFileMb * 1024) {
      openSnackBar(`Files up to ${CLAIMS_TEST_DATA.maxFileMb} MB`, false);
      return;
    }
    const id = `f${++seed}`;
    // One file per document type: a new one replaces the old.
    update(d => ({
      attachments: [
        ...d.attachments.filter(a => a.docTypeId !== doc.id),
        { id, docTypeId: doc.id, name, sizeKb, progress: 0 },
      ],
    }));
    await uploadClaimFile(progress => patchFile(id, { progress }));
  };

  const fromCamera = async (doc: ClaimDocType) => {
    const res = await launchCamera({ mediaType: 'photo', quality: 0.7 });
    const a = res.assets?.[0];
    if (!res.didCancel && a) await addFile(doc, a.fileName ?? 'photo.jpg', a.fileSize);
  };

  const fromFiles = async (doc: ClaimDocType) => {
    try {
      const [f] = await pick({ type: [types.pdf, types.images] });
      if (f) await addFile(doc, f.name ?? 'document', f.size);
    } catch {
      // Cancelled.
    }
  };

  const choose = (doc: ClaimDocType) =>
    Alert.alert(translateKey(doc.label), undefined, [
      { text: translateKey('Take a photo'), onPress: () => fromCamera(doc) },
      { text: translateKey('Choose a file'), onPress: () => fromFiles(doc) },
      { text: translateKey('Cancel'), style: 'cancel' },
    ]);

  return (
    <Card>
      <SectionTitle
        title="Attachments"
        required
        subtitle={`Documents required for ${cover?.label ?? 'this claim'}. At least one document is required.`}
      />
      {uploaded === 0 && (
        <Note tone="error" text="Attach at least one document to submit the claim." style={styles.noteTop} />
      )}

      {docs.map(doc => {
        const file = data.attachments.find(a => a.docTypeId === doc.id);
        const done = file?.progress === 100;
        const uploading = !!file && !done;
        return (
          <View key={doc.id} style={[row, styles.doc, done && styles.docDone, uploading && styles.docUploading]}>
            {done ? (
              <View style={styles.check}>
                <BrandIcon name="check" size={widthPercentage(4)} color={brandColors.successDark} />
              </View>
            ) : (
              <IconTile name="file_text" size={widthPercentage(10)} />
            )}
            <View style={styles.flex}>
              <TranslatedText style={[styles.docTitle, align]}>{doc.label}</TranslatedText>
              <TranslatedText style={[styles.docSub, align, done && styles.docSubDone]} numberOfLines={1}>
                {file
                  ? uploading
                    ? `${file.name} · uploading…`
                    : `${file.name} · ${sizeLabel(file.sizeKb)}`
                  : doc.hint}
              </TranslatedText>
              {uploading && (
                <View style={styles.bar}>
                  <View style={[styles.barFill, { width: `${file.progress}%` }]} />
                </View>
              )}
            </View>
            {uploading ? (
              <TranslatedText style={styles.percent}>{`${file.progress}%`}</TranslatedText>
            ) : done ? (
              <TouchableOpacity
                hitSlop={10}
                onPress={() => update(d => ({ attachments: d.attachments.filter(a => a.id !== file.id) }))}
              >
                <BrandIcon name="x_circle" size={widthPercentage(5.5)} color={brandColors.iconInactive} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => choose(doc)} style={styles.upload}>
                <BrandIcon name="upload" size={widthPercentage(4.6)} color={brandColors.brandBlue} />
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      <TranslatedText style={styles.limits}>
        {`Up to ${CLAIMS_TEST_DATA.maxFileMb} MB per file · PDF, JPG or PNG`}
      </TranslatedText>
    </Card>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  noteTop: { marginBottom: heightPercentage(1.2) },
  doc: {
    alignItems: 'center',
    gap: widthPercentage(3),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C9D3DD',
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3),
    marginBottom: heightPercentage(1),
  },
  docDone: { borderStyle: 'solid', borderColor: '#BFE3D4', backgroundColor: '#F2FAF6' },
  docUploading: { borderStyle: 'solid', borderColor: brandColors.brandBlue },
  check: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(5),
    backgroundColor: '#E6F5EF',
    borderWidth: 1.5,
    borderColor: brandColors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontWeight: '700' },
  docSub: { color: brandColors.textSecondary, fontSize: widthPercentage(3), marginTop: 2 },
  docSubDone: { color: brandColors.successDark },
  bar: { height: 4, borderRadius: 2, backgroundColor: '#E3E8EE', marginTop: heightPercentage(0.6), overflow: 'hidden' },
  barFill: { height: 4, backgroundColor: brandColors.brandBlue },
  percent: { color: brandColors.brandBlue, fontSize: widthPercentage(3.2), fontWeight: '700' },
  upload: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(3),
    backgroundColor: '#E8F0F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  limits: { color: brandColors.textSecondary, fontSize: widthPercentage(2.9), textAlign: 'center', marginTop: heightPercentage(0.6) },
});

export default DocumentsStep;
