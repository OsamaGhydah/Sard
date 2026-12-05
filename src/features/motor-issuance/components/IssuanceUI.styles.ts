import { StyleSheet } from 'react-native';
import {
  headerSize,
  insideMargin,
  mainpadding,
  outsideMargin,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

// Shared styles for the issuance journey. Values follow the Figma tokens
// (card radius 16, input radius 10, border #D5DCE3, page bg #F6F8FA).
const BORDER = '#D5DCE3';
const R_CARD = 16;
const R_INPUT = 10;
const tiny = smallTextSize * 0.85;

export const createStyles = (theme: any) =>
  StyleSheet.create({
    flex1: { flex: 1 },
    page: { flex: 1, backgroundColor: theme.background },
    scroll: { paddingHorizontal: mainpadding, paddingBottom: outsideMargin * 3 },
    gap: { gap: outsideMargin },

    /* Titles */
    pageTitleWrap: { marginTop: outsideMargin * 1.5, marginBottom: outsideMargin },
    pageTitle: { fontSize: headerSize * 1.35, fontWeight: 'bold', color: theme.textPrimary },
    pageTitleAccent: { color: theme.secondary },
    pageSubtitle: { marginTop: 4, fontSize: smallTextSize, color: theme.textMuted, lineHeight: smallTextSize * 1.5 },

    /* Card */
    card: {
      backgroundColor: theme.white,
      borderRadius: R_CARD,
      borderWidth: 1,
      borderColor: '#E6EBF0',
      padding: widthPercentage(4.5),
      marginBottom: outsideMargin,
    },
    cardHeader: { alignItems: 'flex-start', gap: 10, marginBottom: outsideMargin },
    cardIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: theme.surfaceTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTitle: { fontSize: textSize, fontWeight: 'bold', color: theme.textPrimary },
    mutedTitle: { color: theme.iconInactive },
    cardTitleBar: { width: 3, height: 16, borderRadius: 2, backgroundColor: theme.secondary },
    cardSubtitle: { marginTop: 3, fontSize: tiny, color: theme.textMuted, lineHeight: tiny * 1.5 },
    badge: { backgroundColor: theme.surfaceTint, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    badgeText: { fontSize: tiny, color: theme.secondary, fontWeight: '700' },

    /* Field */
    field: { marginBottom: outsideMargin },
    fieldLabel: { fontSize: smallTextSize, color: theme.textPrimary, marginBottom: 6 },
    required: { color: theme.error, fontSize: smallTextSize },
    inputBox: {
      alignItems: 'center',
      gap: 8,
      height: 48,
      borderWidth: 1,
      borderColor: BORDER,
      borderRadius: R_INPUT,
      paddingHorizontal: 12,
      backgroundColor: theme.white,
    },
    inputLocked: { backgroundColor: '#EEF1F4', borderColor: '#E6EBF0' },
    inputFocused: { borderColor: theme.secondary, borderWidth: 1.5 },
    inputError: { borderColor: theme.error, backgroundColor: '#FFF6F5' },
    hintText: { marginTop: 4, fontSize: tiny * 0.95, color: theme.textMuted },
    input: { flex: 1, fontSize: smallTextSize, color: theme.textPrimary, paddingVertical: 0 },
    inputTextLocked: { color: theme.textMuted },
    errorText: { marginTop: 4, fontSize: tiny, color: theme.error },

    /* Banner */
    banner: { alignItems: 'center', gap: 8, borderRadius: R_INPUT, padding: 12, marginBottom: outsideMargin },
    bannerText: { flex: 1, fontSize: tiny, lineHeight: tiny * 1.5 },

    /* Segmented */
    segmented: { backgroundColor: '#EEF1F4', borderRadius: 12, padding: 4, marginBottom: outsideMargin },
    segment: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
    segmentActive: { backgroundColor: theme.white, elevation: 1, shadowOpacity: 0.06, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
    segmentText: { fontSize: tiny, color: theme.textMuted, textAlign: 'center' },
    segmentTextActive: { color: theme.textPrimary, fontWeight: '700' },

    /* Info rows */
    infoRow: { justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, gap: 12 },
    infoLabel: { fontSize: smallTextSize, color: theme.textMuted },
    infoValue: { flexShrink: 1, fontSize: smallTextSize, color: theme.textPrimary, fontWeight: '600' },
    divider: { height: 1, backgroundColor: '#E6EBF0', marginVertical: insideMargin },

    /* Summary bar */
    summaryBar: {
      backgroundColor: theme.white,
      paddingHorizontal: mainpadding,
      paddingTop: insideMargin * 1.5,
      paddingBottom: outsideMargin * 1.5,
      borderTopWidth: 1,
      borderTopColor: '#E6EBF0',
    },
    summaryPriceRow: { justifyContent: 'space-between', alignItems: 'center', marginBottom: insideMargin },
    summaryLabel: { fontSize: smallTextSize, color: theme.textMuted },
    summaryPrice: { fontSize: headerSize * 1.15, fontWeight: 'bold', color: theme.primary },
    summaryHint: { fontSize: tiny, color: theme.textMuted, textAlign: 'center', marginBottom: insideMargin },
    summaryButton: { width: '100%' },
    action: {
      width: '100%',
      height: heightPercentage(6.2),
      borderRadius: 12,
      backgroundColor: theme.navy,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: widthPercentage(4),
    },
    actionDisabled: { backgroundColor: '#C9D3DD' },
    actionText: { color: '#FFFFFF', fontSize: widthPercentage(4), fontWeight: '700', textAlign: 'center' },

    /* Selectable tile (usage, payment method) */
    tileGrid: { flexWrap: 'wrap', gap: 10 },
    tile: {
      width: '31%',
      flexGrow: 1,
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 6,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: BORDER,
      backgroundColor: theme.white,
      gap: 6,
    },
    usageTile: {
      width: '48%',
      flexGrow: 1,
      alignItems: 'center',
      gap: 8,
      padding: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#D5DCE3',
      backgroundColor: theme.white,
    },
    tileActive: { borderColor: theme.secondary, borderWidth: 1.5, backgroundColor: theme.surfaceTint },
    tileIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: theme.surfaceTint, alignItems: 'center', justifyContent: 'center' },
    tileIconActive: { backgroundColor: theme.secondary },
    tileLabel: { fontSize: tiny * 1.05, fontWeight: '700', color: theme.textPrimary, textAlign: 'center' },
    tileHint: { fontSize: tiny * 0.9, color: theme.textMuted, textAlign: 'center' },

    /* Package card */
    pkg: { borderRadius: 14, borderWidth: 1, borderColor: BORDER, padding: 14, marginBottom: 10, backgroundColor: theme.white },
    pkgActive: { borderColor: theme.secondary, borderWidth: 1.5, backgroundColor: '#F4F9FE' },
    pkgDisabled: { opacity: 0.55, backgroundColor: '#F6F8FA' },
    pkgTop: { alignItems: 'center', gap: 8 },
    pkgName: { fontSize: textSize, fontWeight: 'bold', color: theme.textPrimary, marginTop: 8 },
    pkgTagline: { fontSize: tiny, color: theme.textMuted, marginTop: 2, marginBottom: 6 },
    pkgInclude: { alignItems: 'center', gap: 6, marginTop: 4 },
    pkgIncludeText: { fontSize: tiny, color: theme.textPrimary },
    pkgPrice: { fontSize: textSize * 1.05, fontWeight: 'bold', color: theme.textPrimary, marginTop: 10 },
    pkgPhotoNote: { alignItems: 'center', gap: 6, marginTop: 6 },
    pkgPhotoText: { fontSize: tiny, color: theme.warning },
    pill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
    pillText: { fontSize: tiny * 0.9, fontWeight: '700' },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
    radioOn: { borderColor: theme.secondary },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.secondary },

    /* Guarantee amount chips */
    chipRow: { flexWrap: 'wrap', gap: 8, marginTop: 6 },
    chip: { minWidth: '22%', flexGrow: 1, height: 40, borderRadius: 10, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
    chipActive: { backgroundColor: theme.secondary, borderColor: theme.secondary },
    chipOther: { borderStyle: 'dashed' },
    chipText: { fontSize: tiny, fontWeight: '700', color: theme.textPrimary },
    chipTextActive: { color: theme.white },
    chipOtherText: { color: theme.secondary },
    rangeText: { marginTop: 6, fontSize: tiny * 0.9, color: theme.textMuted },

    /* Document / photo upload */
    docRow: { alignItems: 'center', gap: 10, borderRadius: 12, borderWidth: 1, borderColor: BORDER, borderStyle: 'dashed', padding: 12, marginBottom: 10 },
    docRowDone: { borderStyle: 'solid', borderColor: '#BFE3D3', backgroundColor: '#F3FAF6' },
    docIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: theme.surfaceTint, alignItems: 'center', justifyContent: 'center' },
    docTitle: { fontSize: smallTextSize, fontWeight: '700', color: theme.textPrimary },
    docHint: { fontSize: tiny, color: theme.textMuted, marginTop: 2 },
    docHintDone: { color: theme.success },
    iconBtn: { width: 34, height: 34, borderRadius: 9, backgroundColor: theme.surfaceTint, alignItems: 'center', justifyContent: 'center' },
    photoGrid: { flexWrap: 'wrap', gap: 10 },
    photoTile: { width: '48%', flexGrow: 1, borderRadius: 12, borderWidth: 1, borderColor: BORDER, padding: 8, alignItems: 'center', backgroundColor: theme.white },
    photoTileDone: { borderColor: '#BFE3D3', backgroundColor: '#F3FAF6' },
    photoTileUploading: { borderColor: theme.secondary, backgroundColor: '#F4F9FE' },
    photoOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
    photoBox: { width: '100%', aspectRatio: 1.5, borderRadius: 8, backgroundColor: theme.surfaceTint, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    photoImg: { width: '100%', height: '100%' },
    photoLabel: { marginTop: 8, fontSize: smallTextSize, fontWeight: '700', color: theme.textPrimary },
    photoHint: { fontSize: tiny * 0.9, color: theme.textMuted, marginTop: 2 },

    /* Quote header (A8) */
    quoteCard: { backgroundColor: theme.primary, borderRadius: R_CARD, padding: widthPercentage(5), marginBottom: outsideMargin },
    quoteLabel: { fontSize: tiny, color: '#B9C7D5' },
    quoteNumber: { fontSize: textSize * 1.1, fontWeight: 'bold', color: theme.white, marginTop: 2 },
    quotePrice: { fontSize: headerSize * 1.5, fontWeight: 'bold', color: theme.white },

    /* Timeline */
    tlRow: { gap: 12, minHeight: 52 },
    tlRail: { alignItems: 'center', width: 24 },
    tlDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.white },
    tlDotDone: { backgroundColor: theme.success, borderColor: theme.success },
    tlDotActive: { backgroundColor: theme.surfaceTint, borderColor: theme.secondary },
    tlLine: { flex: 1, width: 2, backgroundColor: BORDER, marginVertical: 2 },
    tlLineDone: { backgroundColor: theme.success },
    tlTitle: { fontSize: smallTextSize, fontWeight: '700', color: theme.textPrimary },
    tlTitleMuted: { color: theme.iconInactive, fontWeight: '400' },
    tlSub: { fontSize: tiny * 0.9, color: theme.textMuted, marginTop: 2 },
    tlSubActive: { color: theme.secondary },

    /* Detail grid (A8 contract) */
    gridCell: { width: '48%', flexGrow: 1, backgroundColor: '#F6F8FA', borderRadius: 10, padding: 10 },
    gridLabel: { fontSize: tiny * 0.9, color: theme.textMuted },
    gridValue: { fontSize: tiny * 1.05, fontWeight: '700', color: theme.textPrimary, marginTop: 3 },

    /* Checkbox row */
    checkRow: { alignItems: 'flex-start', gap: 10, marginBottom: 12 },
    checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
    checkboxOn: { backgroundColor: theme.secondary, borderColor: theme.secondary },
    checkText: { flex: 1, fontSize: tiny * 1.05, color: theme.textPrimary, lineHeight: tiny * 1.6 },

    /* Countdown (A10) */
    countdown: { backgroundColor: theme.warningBg, borderRadius: R_CARD, borderWidth: 1, borderColor: '#F3D9A8', padding: 14, marginTop: outsideMargin },
    countdownBoxes: { gap: 8, marginTop: 10, justifyContent: 'center' },
    countdownBox: { backgroundColor: theme.white, borderRadius: 10, paddingVertical: 8, width: 64, alignItems: 'center' },
    countdownNum: { fontSize: headerSize, fontWeight: 'bold', color: theme.textPrimary },
    countdownUnit: { fontSize: tiny * 0.85, color: theme.textMuted },

    /* Payment methods */
    payMethod: { alignItems: 'center', gap: 10, borderRadius: 12, borderWidth: 1, borderColor: BORDER, padding: 12, marginBottom: 10 },
    payMethodActive: { borderColor: theme.secondary, backgroundColor: theme.surfaceTint },
    payLogo: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
    payLogoText: { color: theme.white, fontWeight: 'bold', fontSize: smallTextSize },
    bankilyPanel: { borderRadius: 14, borderWidth: 1, borderColor: theme.bankily, backgroundColor: '#FFF8F2', padding: 14, marginBottom: 10 },
    stepsBox: { borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: '#F0C9A6', padding: 10, marginBottom: 12 },
    stepsText: { fontSize: tiny, color: theme.textPrimary, lineHeight: tiny * 1.7 },

    /* OTP / code boxes (used with auth CodeInput) */
    codeRow: { justifyContent: 'center', gap: 8, marginVertical: outsideMargin },
    codeBox: { width: 44, height: 50, borderRadius: 10, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.white },
    codeBoxFilled: { borderColor: '#B9C7D5' },
    codeBoxActive: { borderColor: theme.secondary, borderWidth: 1.5 },
    codeDigit: { fontSize: headerSize, fontWeight: '700', color: theme.textPrimary },
    codeBoxBankily: { borderColor: '#F0C9A6' },

    /* Modal sheet */
    backdrop: { flex: 1, backgroundColor: 'rgba(27,42,57,0.45)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: theme.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: widthPercentage(5), paddingBottom: outsideMargin * 2.5 },
    // List filters (same look as the claims list): small pills that wrap.
    filterRow: { flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    filterChip: {
      borderWidth: 1,
      borderColor: '#E3E8EE',
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: theme.white,
      alignItems: 'center',
      gap: 4,
    },
    filterChipActive: { backgroundColor: theme.headerNavy, borderColor: theme.headerNavy },
    filterText: { fontSize: tiny, color: theme.textMuted },
    filterTextActive: { color: theme.white, fontWeight: '700' },
    selectRow: { alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10, borderRadius: 10 },
    selectRowActive: { backgroundColor: theme.surfaceTint },
    progressTrack: { height: 6, borderRadius: 3, backgroundColor: '#EEF1F4', overflow: 'hidden', marginBottom: 12 },
    progressFill: { height: 6, borderRadius: 3 },
    grid: { flexWrap: 'wrap', columnGap: 10 },
    half: { width: '48%', flexGrow: 1 },
    refRow: { justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#EEF1F4', gap: 10 },
    refHeader: { fontSize: tiny * 0.95, color: theme.textMuted, marginBottom: 4 },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: theme.white, fontWeight: 'bold', fontSize: smallTextSize },
    replaceBtn: { borderRadius: 9, borderWidth: 1, borderColor: '#BFE3D3', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: theme.white },
    replaceText: { fontSize: tiny, fontWeight: '700', color: theme.successDark },
    errorCard: { borderColor: theme.error, borderWidth: 1.5 },
    checkTable: { borderRadius: 10, borderWidth: 1, borderColor: '#E6EBF0', padding: 10, marginBottom: 8 },
    checkTableBad: { borderColor: '#F3C1BC', backgroundColor: '#FFF6F5' },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#D5DCE3', marginBottom: 16 },
    centerBox: { backgroundColor: theme.white, borderRadius: 20, padding: widthPercentage(6), marginHorizontal: mainpadding, alignItems: 'center' },
    centerBackdrop: { flex: 1, backgroundColor: 'rgba(27,42,57,0.45)', justifyContent: 'center' },
    sheetTitle: { fontSize: headerSize * 1.1, fontWeight: 'bold', color: theme.textPrimary },
    sheetSub: { fontSize: tiny * 1.05, color: theme.textMuted, marginTop: 4, lineHeight: tiny * 1.6 },
    linkText: { fontSize: tiny * 1.05, color: theme.secondary, fontWeight: '700' },
    mutedSmall: { fontSize: tiny, color: theme.textMuted },
    closeBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#EEF1F4', alignItems: 'center', justifyContent: 'center' },

    /* Success (A11) */
    successIconOuter: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#E2F3EC', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: outsideMargin * 2 },
    successIconInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.success, alignItems: 'center', justifyContent: 'center' },
    centerTitle: { fontSize: headerSize * 1.35, fontWeight: 'bold', color: theme.textPrimary, textAlign: 'center', marginTop: outsideMargin },
    centerSub: { fontSize: smallTextSize, color: theme.textMuted, textAlign: 'center', marginTop: 6, lineHeight: smallTextSize * 1.5 },
    downloadBtn: { alignItems: 'center', gap: 4, borderWidth: 1, borderColor: BORDER, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: theme.white },
    secondaryBtn: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.white },
    secondaryBtnText: { fontSize: smallTextSize, fontWeight: '700', color: theme.textPrimary },
  });
