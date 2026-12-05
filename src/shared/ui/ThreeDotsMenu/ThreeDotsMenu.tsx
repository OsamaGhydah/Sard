// ThreeDotsMenu.tsx
import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import EllipsisIcon from '@/assets/SVGs/EllipsisIcon';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

// TEMP
// eslint-disable-next-line no-restricted-imports
import { useSelector } from 'react-redux';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/ThreeDotsMenu/ThreeDotsMenu.styles';
import { insideMargin } from '@/shared/theme/globalStyles';

export type PropsType = {
  onSelect: any;
  options: any;
  id: any;
  index: any;
  setId: any;
  icon?: any;
  iconSize?: any;
  iconColor?: any;
};

const ThreeDotsMenu = (props: PropsType) => {
  const [visible, setVisible] = useState(false);

  const isRTLStore: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.isRTL,
  );
  const layoutDirection = isRTLStore;

  const handleSelect = (option: string) => {
    props.onSelect(option, props.id);
    setVisible(false);
  };



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);




  return (
    <View>
      <TouchableOpacity
        onPress={() => {
          props.setId(visible ? null : props.index);
          setVisible(!visible);
        }}
      >
        <EllipsisIcon
          size={heightPercentage(2) + widthPercentage(2)}
          color="black"
        />
      </TouchableOpacity>
      {visible && props.index == props.id && (
        <View>
          <TouchableOpacity
            style={styles.overlay}
            onPress={() => setVisible(false)}
          >
            <View
              style={[
                styles.menu,
                layoutDirection
                  ? {
                    left: widthPercentage(3),
                  }
                  : { right: widthPercentage(3) },
              ]}
            >
              {props.options.map((opt: any, index: number) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelect(opt.option)}
                  style={styles.menuItem}
                >
                  <CustomRowView>
                    <TranslatedText style={styles.menuText}>{opt.option}</TranslatedText>
                    <opt.icon
                      size={heightPercentage(1.3) + widthPercentage(1.3)}
                      color={Colors.primary}
                      style={{
                        marginHorizontal: insideMargin
                      }}
                    />
                  </CustomRowView>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};


export default ThreeDotsMenu;
