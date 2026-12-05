import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import CircleInfoOutlined from '@/assets/SVGs/CircleInfoOutlined';
import HeadsetIcon from '@/assets/SVGs/HeadsetIcon';
import GlobeIcon from '@/assets/SVGs/GlobeIcon';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import {
  CoverageKind,
  usePricesAndBenefitsStep,
} from '@/features/medical-mednet/steps/prices-and-benefits/usePricesAndBenefitsStep';
import { createStyles } from '@/features/medical-mednet/steps/prices-and-benefits/PricesAndBenefitsStep.styles';
import ConsentTermsPopup from '@/shared/components/ConsentTermsPopup/ConsentTermsPopup';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { widthPercentage } from '@/shared/utils/dimensions';
import useRTLDirection from '@/shared/hooks/useRTL';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';
import { useNavigation } from '@react-navigation/native';
import RefusePlanConfirmModal from '@/features/medical-mednet/steps/prices-and-benefits/components/RefusePlanConfirmModal/RefusePlanConfirmModal';

const ICON_IN_TILE = 18;

type StepStyles = ReturnType<typeof createStyles>;

function CoverageIconTile({
  kind,
  color,
  markStyle,
}: {
  kind: CoverageKind;
  color: string;
  markStyle: StepStyles['outpatientMark'];
}) {
  switch (kind) {
    case 'inpatient':
      return <CircleInfoOutlined size={ICON_IN_TILE} color={color} />;
    case 'outpatient':
      return <Text style={[markStyle, { color }]}>✦</Text>;
    case 'shield':
      return <ShieldIcon size={ICON_IN_TILE} color={color} />;
    case 'headset':
      return <HeadsetIcon size={ICON_IN_TILE} color={color} />;
    case 'globe':
      return <GlobeIcon size={ICON_IN_TILE} color={color} />;
    default:
      return null;
  }
}

export default function PricesAndBenefitsStep(props: MedicalStepProps) {
  const navigation: any = useNavigation();
  const {
    styles,
    totalPremium,
    memberBreakdown,
    coverageBenefits,
    onRefuse,
    continueFunc,
    backFunc,
  } = usePricesAndBenefitsStep({ props });

  const [showPopup, setShowPopup] = useState(false);
  const [showRefuseConfirm, setShowRefuseConfirm] = useState(false);
  const [checkBox1Status, setCheckBox1Status] = useState(false);
  const [checkBox2Status, setCheckBox2Status] = useState(false);
  const isRTL = useRTLDirection();
  const s = styles as any;

  const terminateJourney = useCallback(() => {
    // keep existing refuse hook side-effects (if any get added later)
    onRefuse?.();
    setShowRefuseConfirm(false);
    navigation.goBack();
  }, [navigation, onRefuse]);

  const openRefuseConfirm = useCallback(() => {
    setShowRefuseConfirm(true);
  }, []);

  return (
    <View style={[styles.rootFlex , sharedStyles.mainBottomPadding]}>
      <View style={styles.card}>
        <View style={styles.premiumCardInner}>
          <TranslatedText style={styles.premiumLabel}>
            Total Premium
          </TranslatedText>
          <CustomRowView style={styles.totalPremiumRow}>
            <Text style={styles.totalPremium}>{totalPremium}</Text>
            <TranslatedText style={styles.totalPremium}>JOD</TranslatedText>
          </CustomRowView>
          <CustomRowView style={styles.coverageBadge}>
            <ShieldIcon size={16} color={Colors.primary} />
            <TranslatedText style={styles.coverageBadgeText}>
              Comprehensive Coverage
            </TranslatedText>
          </CustomRowView>
        </View>
      </View>

      <View style={styles.card}>
        <View style={[styles.cardTitleRow, isRTL && styles.cardTitleRowRTL]}>
          <TranslatedText style={styles.cardTitle}>
            Member Breakdown
          </TranslatedText>

          <CustomRowView
            style={{
              gap: widthPercentage(2),
            }}
          >
            <Text>{memberBreakdown.length}</Text>
            <TranslatedText style={styles.cardTitleMeta}>
              members
            </TranslatedText>
          </CustomRowView>
        </View>
        {memberBreakdown.map((m, i) => (
          <View
            key={`${m.name}-${i}`}
            style={[
              styles.memberRow,
              isRTL && styles.memberRowRTL,
              i === memberBreakdown.length - 1 && styles.memberRowLast,
            ]}
          >
            <View
              style={[styles.memberTextCol, isRTL && styles.memberTextColRTL]}
            >
              <Text style={[styles.memberName, isRTL && styles.memberNameRTL]}>
                {m.name}
              </Text>
              <View style={[s.memberMetaRow, isRTL && styles.memberMetaRowRTL]}>
                {isRTL ? (
                  <>
                    <View style={s.memberMetaGroup}>
                      <TranslatedText
                        style={[
                          styles.memberMeta,
                          isRTL && styles.memberMetaRTL,
                        ]}
                      >
                        Class
                      </TranslatedText>
                      <Text
                        style={[
                          styles.memberMeta,
                          isRTL && styles.memberMetaRTL,
                        ]}
                      >
                        {m.class}
                      </Text>
                    </View>
                    <TranslatedText style={s.memberMetaSeparator}>
                      •
                    </TranslatedText>
                    <View style={s.memberMetaGroup}>
                      <Text
                        style={[
                          styles.memberMeta,
                          isRTL && styles.memberMetaRTL,
                        ]}
                      >
                        {m.age != null ? `${m.age}` : '—'}
                      </Text>
                      <TranslatedText
                        style={[
                          styles.memberMeta,
                          isRTL && styles.memberMetaRTL,
                        ]}
                      >
                        y
                      </TranslatedText>
                    </View>
                    <TranslatedText style={s.memberMetaSeparator}>
                      •
                    </TranslatedText>
                    <Text
                      style={[styles.memberMeta, isRTL && styles.memberMetaRTL]}
                    >
                      {m.role}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.memberMeta}>{m.role}</Text>
                    <TranslatedText style={s.memberMetaSeparator}>
                      •
                    </TranslatedText>
                    <View style={s.memberMetaGroup}>
                      <Text style={styles.memberMeta}>
                        {m.age != null ? `${m.age}` : '—'}
                      </Text>
                      <TranslatedText style={styles.memberMeta}>
                        y
                      </TranslatedText>
                    </View>
                    <TranslatedText style={s.memberMetaSeparator}>
                      •
                    </TranslatedText>
                    <View style={s.memberMetaGroup}>
                      <TranslatedText style={styles.memberMeta}>
                        Class
                      </TranslatedText>
                      <Text style={styles.memberMeta}>{m.class}</Text>
                    </View>
                  </>
                )}
              </View>
            </View>
            <CustomRowView style={styles.memberPriceRow}>
              <TranslatedText style={styles.memberPrice}>JOD</TranslatedText>
              <Text style={styles.memberPrice}>{m.price}</Text>
            </CustomRowView>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitleOnly}>
          Coverage Includes
        </TranslatedText>
        {coverageBenefits.map((item, i) => (
          <View key={`${item.kind}-${i}`} style={styles.coverageRow}>
            <View
              style={[
                styles.coverageIconWrap,
                { backgroundColor: item.iconBg },
              ]}
            >
              <CoverageIconTile
                kind={item.kind}
                color={item.iconColor}
                markStyle={styles.outpatientMark}
              />
            </View>
            <View style={styles.coverageTextBlock}>
              <TranslatedText style={styles.coverageTitle}>
                {item.title}
              </TranslatedText>
              <TranslatedText style={styles.coverageDesc}>
                {item.description}
              </TranslatedText>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actionsFooter}>
         <PrimaryButton
          name="Refuse Plan"
          style={sharedStyles.refuseBtn}
          onPress={openRefuseConfirm}
        />
        <PrimaryButton
          name="Continue"
          style={sharedStyles.primaryNextBtn}
          onPress={() => setShowPopup(true)}
        />
        <PrimaryButton
          name="Back"
          textStyle={sharedStyles.secondaryTxtStyle}
          style={sharedStyles.secondaryBtn}
          onPress={backFunc}
        />
      </View>

      <ConsentTermsPopup
        show={showPopup}
        setShow={setShowPopup}
        checkBox1Status={checkBox1Status}
        setCheckBox1Status={setCheckBox1Status}
        checkBox2Status={checkBox2Status}
        setCheckBox2Status={setCheckBox2Status}
        onContinue={continueFunc}
      />

      <RefusePlanConfirmModal
        visible={showRefuseConfirm}
        isRTL={isRTL}
        onConfirm={terminateJourney}
        onCancel={() => setShowRefuseConfirm(false)}
      />

      
    </View>
  );
}
