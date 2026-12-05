import React, { forwardRef, useImperativeHandle, useMemo } from 'react';
import { View, FlatList, Pressable } from 'react-native';
import CustomText from '@/shared/ui/CustomText/CustomText';
import CustomTextInput from '@/shared/ui/CustomTextInput/CustomTextInput';
import { useDropDown } from '@/shared/ui/DropDown/useDropDown';
import { DropDownProps } from '@/shared/ui/DropDown/DropDown.types';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import ChevronDownIcon from '@/assets/SVGs/ChevronDownIcon';
import XIcon from '@/assets/SVGs/XIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import GlobalStyles, { textSize, insideMargin } from '@/shared/theme/globalStyles';
import IconButton from '@/shared/ui/IconButton/IconButton';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/DropDown/DropDown.styles';

const DropDown = forwardRef((props: DropDownProps, ref) => {
  const {
    internalInputRef,
    listData,
    selectedValue,
    isClicked,
    setIsClicked,
    searchText,
    onSearch,
    selectItem,
    focus,
    blur,
    clear,
    layoutDirection,
    setSearchText
  } = useDropDown(props);

  useImperativeHandle(ref, () => ({ focus, blur, clear }));



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.container}>
      {isClicked ? (
        <CustomRowView
          style={[
            styles.searchInputContainerStyle,
            props.dropDownSelectorStyle,
            props.searchInputContainerStyle,
            props.singleEdge
              ? layoutDirection
                ? {
                  borderRadius: 0,
                  borderTopLeftRadius: widthPercentage(0),
                  borderBottomRightRadius: widthPercentage(0),
                }
                : {
                  borderRadius: 0,
                  borderTopRightRadius: widthPercentage(0),
                  borderBottomRightRadius: widthPercentage(0),
                }
              : {
                borderRadius: 0,
                borderTopRightRadius: widthPercentage(2),
                borderTopLeftRadius: widthPercentage(2),
              },
          ]}
        >
          <CustomTextInput
            ref={internalInputRef}
            inputContainerStyle={[
              styles.searchInputSubContainerStyle,
              { backgroundColor: props.searchInputContainerStyle?.backgroundColor },
            ]}
            placeholderTextColor={
              props.placeholderTextColor
            }
            onChangeText={onSearch}
            placeholder={translateKey('Search')}
            style={[
              styles.searchInput,
              !layoutDirection ? styles.paddingLeft : styles.paddingRight,
              {
                color: props.textColoer ? props.textColoer : Colors.black,
                fontSize: props.textSize ? props.textSize : textSize,
              },
            ]}
          />

          <IconButton
            name={
              <XIcon
                color={props.iconColor ? props.iconColor : Colors.ternary}
                size={
                  props.iconSize
                    ? props.iconSize
                    : widthPercentage(1.2) + heightPercentage(1.2)
                }
              />
            }
            onPress={() => {
              setIsClicked(false);
              setSearchText('');
            }}
            style={styles.xButtonStyle}
          />
        </CustomRowView>
      ) : (
        <CustomRowView
          style={[
            styles.dropDownSelectorStyle,
            props.dropDownSelectorStyle,
            props.disabled ? styles.disabledDropDownSelectorStyle : '',
          ]}
        >
          <Pressable
            disabled={props.disabled}
            style={({ pressed }) => [
              { opacity: pressed ? 0.5 : 1 },
              styles.pressableStyle,
            ]}
            onPress={() => {
              setIsClicked(true);
              props.onClickFunction?.();
            }}
          >
            <CustomRowView>
              {props.translateValues ? (
                <TranslatedText
                  AutoDirection={true}
                  style={{
                    color: props.textColoer ? props.textColoer : Colors.black,
                    fontSize: props.textSize ? props.textSize : textSize,
                    paddingLeft: insideMargin,
                    paddingRight: insideMargin,
                  }}
                >
                  {selectedValue[props?.listLabel]
                    ? selectedValue[props?.listLabel]
                    : translateKey(props?.placeHolder) || ''}
                </TranslatedText>
              ) : (
                <CustomText
                  style={{
                    color: props.textColoer ? props.textColoer : Colors.black,
                    fontSize: props.textSize ? props.textSize : textSize,
                    paddingLeft: insideMargin,
                    paddingRight: insideMargin,
                  }}
                >
                  {selectedValue[props?.listLabel]
                    ? selectedValue[props?.listLabel]
                    : translateKey(props?.placeHolder) || ''}
                </CustomText>
              )}
            </CustomRowView>
          </Pressable>

          <IconButton
            disabled={props.disabled}
            name={
              props.disabled
                ? props.icon || (
                  <ChevronDownIcon
                    size={
                      props.iconSize
                        ? props.iconSize
                        : widthPercentage(1.5) + heightPercentage(1.5)
                    }
                    color={props.iconColor ? props.iconColor : Colors.ternary}
                  />
                )
                : selectedValue[props?.listLabel] && !props.notRemovable
                  ? (
                    <XIcon
                      color={props.iconColor ? props.iconColor : Colors.ternary}
                      size={
                        props.iconSize
                          ? props.iconSize
                          : widthPercentage(1.2) + heightPercentage(1.2)
                      }
                    />
                  )
                  : props.icon || (
                    <ChevronDownIcon
                      size={
                        props.iconSize
                          ? props.iconSize
                          : widthPercentage(1.5) + heightPercentage(1.5)
                      }
                      color={props.iconColor ? props.iconColor : Colors.ternary}
                    />
                  )
            }
            onPress={() => {
              if (selectedValue[props?.listLabel] && !props.notRemovable) {
                selectItem({});
                setSearchText('');
              } else {
                setIsClicked(true);
                props.onClickFunction?.();
                setSearchText('');
              }
            }}
            style={styles.xButtonStyle}
          />
        </CustomRowView>
      )}


      {isClicked ? (
        <View
          style={[
            styles.dropDownMenuStyle,
            props.dropDownMenuStyle,
            props.backgroundWithOpacityForMenu
              ? { backgroundColor: 'transparent' }
              : {},
          ]}>
          {listData?.length ? (
            <FlatList
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
              scrollEnabled={true}
              onEndReached={() => {
                props.onScrollEndReached ? props.onScrollEndReached() : '';
              }}
              data={listData}
              keyExtractor={(item, index: any) =>
                item[
                props.listUniqueKey ? props.listUniqueKey : props.listValue
                ] + `${index}`
              }
              renderItem={({ item, index }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.listItem,
                    { opacity: pressed ? 0.5 : 1 },
                    index == listData.length - 1 && { borderBottomWidth: 0 }
                  ]}
                  onPress={() => {
                    selectItem(item);
                  }}>

                  <CustomRowView>

                    {

                      props.nonTextContent ?

                        <>
                          {item[props?.listLabel]}
                        </>
                        :
                        props.translateValues ? (
                          <TranslatedText
                            AutoDirection={true}
                            style={{
                              color: props.textColoerForMenu
                                ? props.textColoerForMenu
                                : props.textColoer
                                  ? props.textColoer
                                  : Colors.black,
                              fontSize: textSize,
                            }}>
                            {item[props?.listLabel]}
                          </TranslatedText>
                        ) : (
                          <CustomText
                            style={{
                              color: props.textColoerForMenu
                                ? props.textColoerForMenu
                                : props.textColoer
                                  ? props.textColoer
                                  : Colors.black,
                              fontSize: textSize,
                            }}>
                            {item[props?.listLabel]}
                          </CustomText>
                        )


                    }
                  </CustomRowView>
                </Pressable>
              )}
            />
          ) : (
            <CustomText
              style={{
                alignSelf: 'center',
                color: props.textColoer ? props.textColoer : Colors.black,
                fontSize: props.textSize ? props.textSize : textSize,
              }}>
              No Data Found
            </CustomText>
          )}

          {props.backgroundWithOpacityForMenu ? (
            <View style={[GlobalStyles.globalBackground, styles.background]}></View>
          ) : (
            ''
          )}
        </View>
      ) : null}
    </View>
  );
});

export default DropDown;
