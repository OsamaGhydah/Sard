import React, { useMemo } from 'react';
import { FunctionWithParamsType } from '@/shared/types/common';
import { CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/components/SectionHeader/SectionHeader.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

export type PropsType = {
  title: string;
  onViewAll?: FunctionWithParamsType;
};

export default function SectionHeader(props: PropsType) {

  
  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


  return (
    <CustomRowView>
      <TranslatedText
        style={styles.text}
      >
        {props.title}
      </TranslatedText>
    </CustomRowView>
  );
}
