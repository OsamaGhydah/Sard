import { CustomRowView, CustomText } from '@/shared/ui';
import ChevronDownIcon from '@/assets/SVGs/ChevronDownIcon';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { LayoutAnimation, View, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { createStyles } from '@/shared/forms/components/CollapsibleTab/CollapsibleTab.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import React, { useEffect, useRef, useState } from 'react';
import { RowControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';

interface CollapsibleTabProps {
  id: string;
  title: string;
  children: React.ReactNode;
  hideBorder?: boolean;
  onPress?: () => void;
  useTranslatedTitle?: boolean;
  rowConfig: RowControlsFields;
  index: number
  checkSubmit: boolean;
  props: any;
}

export const CollapsibleTab: React.FC<CollapsibleTabProps> = ({
  id,
  title,
  children,
  hideBorder,
  onPress,
  useTranslatedTitle,
  rowConfig,
  index,
  checkSubmit,
  props
}) => {
  const [isOpen, setIsOpen] = useState(false); // LOCAL STATE ONLY 🔥

  const Colors = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors,
  );
  const styles = createStyles(Colors);

  const toggleCollapse = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsOpen(prev => !prev); // فتح/إغلاق التاب

    onPress && onPress();
  };
  const isFirstRun = useRef(true);




  function checkErorr() {
    const shouldOpen = props.fieldsDefinition[index].formControls.some(
      (field: any) =>
        props.errors[field.controlName] &&
        props.touched[field.controlName]
    );

    if (shouldOpen) {
      setIsOpen(true);
    }
  }


  useEffect(() => {
    checkErorr();
  }, [checkSubmit]);

  useEffect(() => {
    if (index === 0 && isFirstRun.current) {
      setIsOpen(true)
    }
  }, [])



  return (
    <View>

      {rowConfig.collapsableRow ?
        <View id={id} style={{ marginBottom: heightPercentage(0) }}>
          <TouchableOpacity onPress={toggleCollapse}>
            <CustomRowView
              style={[styles.sectionHeader, hideBorder ? { borderTopWidth: 0 } : {}]}>
              {rowConfig.showName ? useTranslatedTitle ? (
                <TranslatedText style={styles.sectionTitle}>{title}</TranslatedText>
              ) : (
                <CustomText style={styles.sectionTitle}>{title}</CustomText>
              ) :
                <View />
              }

              <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
                <ChevronDownIcon
                  size={widthPercentage(1.8) + heightPercentage(1.8)}
                  color={Colors.primary}
                />
              </View>
            </CustomRowView>
          </TouchableOpacity>

          {isOpen && <View style={styles.collapsibleContent}>{children}</View>}
        </View>
        :
        <View>
          <View style={styles.collapsibleContent}>{children}</View>
        </View>
      }
    </View>

  );
};
