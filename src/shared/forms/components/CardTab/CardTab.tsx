import React from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';

import { CustomText } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { createStyles } from '@/shared/forms/components/CardTab/CardTab.styles';

interface CardTabProps {
  title?: string;
  children: React.ReactNode;
  useTranslatedTitle?: boolean;
  checkSubmit: boolean;
  hideBorder: boolean;
  id: string;
  rowConfig: any;
  index: number;
  props: any;
}

export const CardTab: React.FC<CardTabProps> = ({
  title,
  children,
  useTranslatedTitle = false,
  rowConfig,
}) => {

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );

  const styles = createStyles(Colors);


  if (!rowConfig?.collapsableRow) {
    return (
      <View>
        {rowConfig?.showName && title && (
          useTranslatedTitle ? (
            <TranslatedText style={styles.title}>
              {title}
            </TranslatedText>
          ) : (
            <CustomText style={styles.title}>
              {title}
            </CustomText>
          )
        )}

        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {rowConfig?.showName && title && (
        <View style={styles.header}>
          {useTranslatedTitle ? (
            <TranslatedText style={styles.title}>
              {title}
            </TranslatedText>
          ) : (
            <CustomText style={styles.title}>
              {title}
            </CustomText>
          )}
        </View>
      )}

      <View style={styles.content}>
        {children}
      </View>

    </View>
  );
};