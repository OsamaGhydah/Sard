import { Checkbox, CustomRowView, CustomText } from '@/shared/ui';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import React, { useMemo, useState } from 'react';
import { View, FlatList, TouchableOpacity, Pressable } from 'react-native';
import ChevronDownIcon from '@/assets/SVGs/ChevronDownIcon';
import { FunctionType, FunctionWithParamsType } from '@/shared/types/common';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { createStyles } from '@/shared/ui/MultiSelectList/MultiSelectList.styles';
import useColors from '@/shared/hooks/useColors';




type GenericObject = { [key: string]: any };

type DropDownProps = {
  items: GenericObject[];
  listValue: string;
  listKey: string;
  placeHolder?: any;
  disabled?: boolean;
  defaultValue?: any;
  onSelect: FunctionWithParamsType;
  dropDownSelectorStyle?: any;
  dropDownMenuStyle?: any;
  searchInputContainerStyle?: any;
  onClickFunction?: FunctionType;
  iconColor?: any;
  iconSize?: any;
  textColoer?: any;
  textColoerForMenu?: any;
};

const MultiSelectDropdown = (props: DropDownProps) => {
  const [selectedItems, setSelectedItems] = useState<any[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [test, setTest] = useState<boolean>(false);

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);





  useMemo(() => {
    if (props.defaultValue && !selectedItems.length && !test) {
      defaultItemsFunction(props.defaultValue);
    } else if (!props.defaultValue && !selectedItems.length) {
      setSelectedItems([]);
    }
  }, [props.defaultValue, props.items]);

  function defaultItemsFunction(params: any) {
    let defaultItems: any = [];
    setTest(true)
    props.items.forEach((element: any, index: number) => {
      if (params.includes(element?.[props.listKey])) {
        defaultItems.push(element?.[props.listKey]);
      }
    });

    setSelectedItems(defaultItems);
  }



  // Handle checkbox press
  const handleCheckboxPress = (isChecked: any, item: any) => {
    let includ: any = selectedItems.includes(item?.[props.listKey]);
    if (isChecked && !includ) {
      // Add item to selectedItems
      let value = [...selectedItems, item?.[props.listKey]];
      setSelectedItems(value);
      props.onSelect(value);
    } else {
      // Remove item from selectedItems
      let value = selectedItems.filter((e) => e !== item?.[props.listKey]);
      setSelectedItems(value);
      props.onSelect(value);
    }
  };

  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const renderItem = ({ item }: any) => {
    return (<Pressable
      style={({ pressed }) => [
        styles.listItem,
        { opacity: pressed ? 0.5 : 1 },
      ]}
      // onPress={(isChecked:any) => handleCheckboxPress(isChecked, item.name, item.id)}
      disabled={true}
    >

      <Checkbox
        title={item?.[props.listValue]}
        checked={selectedItems.find(e => {
          return (e === item?.[props.listKey]);
        }) ? true : false}
        onPress={(isChecked: any) => handleCheckboxPress(isChecked, item)}
        inputName={item?.[props.listValue]}
        checkBoxSize={20}
        checkBoxColor="#007BFF"
      />
    </Pressable>);

  };

  return (
    <View style={styles.container}>
      {/* Dropdown Button */}
      <TouchableOpacity onPress={toggleDropdown}>
        <CustomRowView style={styles.dropdownButton}>
          <CustomRowView style={styles.textsContainer}>
            <TranslatedText style={styles.dropdownButtonText}>
              Selected:
            </TranslatedText>
            <CustomText> {selectedItems.length} </CustomText>
            <TranslatedText>items</TranslatedText>
          </CustomRowView>
          <ChevronDownIcon
            size={
              widthPercentage(1.5) + heightPercentage(1.5)
            }
            color={
              Colors.ternary
            } />
        </CustomRowView>

      </TouchableOpacity>

      {/* Dropdown List */}
      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          <FlatList
            data={props?.items}
            renderItem={renderItem}
            keyExtractor={(item) => item?.[props.listKey]?.toString()}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </View>
  );
};



export default MultiSelectDropdown;

