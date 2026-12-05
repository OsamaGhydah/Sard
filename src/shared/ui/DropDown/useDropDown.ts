// hooks/useDropDown.ts
import { useEffect, useState, useRef } from 'react';
import { TextInput } from 'react-native-gesture-handler';
import { UseDropDownProps } from '@/shared/ui/DropDown/DropDown.types';
import useRTLDirection from '@/shared/hooks/useRTL';



export const useDropDown = (props: UseDropDownProps) => {
  const internalInputRef = useRef<TextInput>(null);
  const [listData, setListData] = useState(props.items || []);
  const [selectedValue, setSelectedValue] = useState<any>({});
  const [isClicked, setIsClicked] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isRTLStore: any = useRTLDirection();
  const layoutDirection = isRTLStore;
  // expose focus, blur, clear for parent
  const focus = () => internalInputRef.current?.focus();
  const blur = () => internalInputRef.current?.blur();
  const clear = () => internalInputRef.current?.clear();

  // handle initial default value
  useEffect(() => {
    // For local search: keep showing filtered list while typing.
    // For remote search: always mirror incoming items (API results) even while searchText is non-empty.
    if (props.useLocalSearch) {
      if (!searchText.length) setListData(props.items || []);
    } else {
      setListData(props.items || []);
    }
    if (!props.items) setSelectedValue({});
    const list = props.items || [];
    const match = list.find(item => item[props.listValue] == props.defaultValue);
    if (match) setSelectedValue(match);
  }, [props.items, props.defaultValue, props.listValue, searchText]);

  // update when `value` changes
  useEffect(() => {
    const list = props.items || [];
    const match = list.find(item => item[props.listValue] == props.value);
    setSelectedValue(match || {});
  }, [props.value, props.items, props.listValue]);

  const onSearch = (text: string) => {
    setSearchText(text);
    if (props.useLocalSearch) {
      const filtered = text
        ? props.items.filter(el =>
            (el[props.listLabel] ?? '')
              .toLowerCase()
              .includes(text.toLowerCase()),
          )
        : props.items;
      setListData(filtered);
    } else {
      props.onSearch?.(text);
    }
  };

  const selectItem = (item: any) => {
    setSearchText('');
    if (!item[props.listLabel]) {
      setSelectedValue({ [props.listLabel]: '', [props.listValue]: '' });
      props.onSelect({ [props.listLabel]: '', [props.listValue]: '' });
      return;
    }
    setSelectedValue(item);
    setIsClicked(false);
    props.onSelect(item);
  };

  return {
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
  };
};
