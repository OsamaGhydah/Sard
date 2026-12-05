import React, { useMemo } from 'react';
import { View } from 'react-native';
import {
  CustomColumnView,
  CustomRowView,
  CustomText,
  ThreeDotsMenu,
} from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { createStyles } from '@/features/policies/components/PoliciesCard/PoliciesCard.styles';
import useColors from '@/shared/hooks/useColors';
import DownloadIcon from '@/assets/SVGs/DownloadIcon';
import ArrowsSpin from '@/assets/SVGs/ArrowsSpin';
import { insideMargin } from '@/shared/theme/globalStyles';
import { generatePolicyReport } from '@/shared/api/apiMapper';
import { downloadFile, openSnackBar } from '@/shared/utils/helpers';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '@/shared/navigation/routes';
import { devLog } from '@/shared/utils/logger';

type PolicyStatus = 'Active' | 'Expired';

type Props = {
  status: boolean;
  policyNumber: string;
  validFrom: string;
  validTo: string;
  policyTypeId: number;
  policyId: number;
  index: number;
  selectedId: number | null;
  setSelectedId: (id: number | null) => void;
  setShowPageLoader: (isLoading: boolean) => void;
};

const PolicyCard = ({
  status,
  policyNumber,
  validFrom,
  validTo,
  policyTypeId,
  policyId,
  index,
  selectedId,
  setSelectedId,
  setShowPageLoader,
}: Props) => {
  const isActive = status;

  const navigation = useNavigation<any>();

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  // Move To Parent
  const getFileContent = async () => {
    try {
      setShowPageLoader(true);

      const payload = {
        applicationId: 8,
        culture: 'en-us',
        outputType: 0,
        policyId: policyId,
        policyTypeId: policyTypeId,
        reportCode: null,
      };
      const reportRes: any = await generatePolicyReport(payload);
      // new Date .
      const isDowloaded = await downloadFile(
        'base64',
        policyId.toString(),
        'pdf',
        '',
        reportRes,
      );
      devLog(isDowloaded, 'After Download');
    } catch (err) {
      devLog('Err', err);
      openSnackBar("Somthing went wrong" , false , true)
    } finally {
      setShowPageLoader(false);
    }
  };

  return (
    <CustomColumnView style={styles.card}>
      <CustomRowView style={styles.firstRow}>
        <CustomRowView style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              isActive ? styles.activeBadge : styles.expiredBadge,
            ]}
          >
            <View
              style={[
                styles.halfStatusBadge,
                isActive ? styles.activeBadge : styles.expiredBadge,
              ]}
            />
          </View>
        </CustomRowView>

        <CustomRowView style={[styles.titleContainer]}>
          <TranslatedText style={styles.title}>Policy no.</TranslatedText>
          <CustomText style={styles.subTitle}>{policyNumber}</CustomText>
        </CustomRowView>

        <View style={styles.threeDotsContainer}>
          <ThreeDotsMenu
            index={index}
            id={selectedId}
            setId={setSelectedId}
            options={[
              {
                option: 'Download PDF',
                icon: DownloadIcon,
              },
               {
                option: 'Renewal', icon: ArrowsSpin
              },
              // Temporary: opens the new renewal journey next to the old one.
              {
                option: 'Renewal (New)', icon: ArrowsSpin
              }
            ]}
            onSelect={(option: string, id: number) => {
              // #
              if (option === 'Download PDF') {
                devLog(option, 'Option', id);
                getFileContent();
              } 
              // else if (option === 'Renewal') {
              //   // Close the menu and start the dedicated renewal journey.
              //   setSelectedId(null);
              //   navigation.navigate(Routes.MotorRenewal, {
              //     // PolicyID: policyId,
              //     PolicyID: 14556153,
              //   });
              // } 
              else if (option === 'Renewal') {
                setSelectedId(null);
                navigation.navigate(Routes.MotorRenewalV2, {
                  // PolicyID: policyId,
                  PolicyID: 14556153,
                });
              }
            }}
          />
        </View>
      </CustomRowView>

      <CustomRowView style={styles.dateContainer}>
        <CustomRowView style={styles.statusContainer} />

        <CustomRowView style={styles.textContainer}>
          <TranslatedText style={styles.dateText}>Status: </TranslatedText>
          <CustomText
            style={[
              styles.dateText,
              {
                marginHorizontal: insideMargin * 0.5,
              },
            ]}
          >
            {status ? 'Active' : 'Expired'}
          </CustomText>
        </CustomRowView>
      </CustomRowView>

      <CustomRowView style={styles.dateContainer}>
        <CustomRowView style={styles.statusContainer} />
        <CustomRowView style={styles.textContainer}>
          <TranslatedText style={styles.dateText}>
            Valid through:
          </TranslatedText>
          <CustomText
            style={[
              styles.dateText,
              {
                marginHorizontal: insideMargin * 0.5,
              },
            ]}
          >
            {validFrom} - {validTo}
          </CustomText>
        </CustomRowView>
      </CustomRowView>
    </CustomColumnView>
  );
};

export default PolicyCard;
