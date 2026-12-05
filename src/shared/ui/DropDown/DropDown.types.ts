import { FunctionType, FunctionWithParamsType } from '@/shared/types/common';

type GenericObject = { [key: string]: any };

export type DropDownProps = {
  items: GenericObject[];
  listLabel: string;
  searchLabel?: string;
  listValue: string;
  listUniqueKey?: string;
  placeHolder?: any;
  useLocalSearch?: boolean;
  disabled?: boolean;
  defaultValue?: string | number;
  onSelect: FunctionWithParamsType;
  onScrollEndReached?: FunctionType;
  onSearch?: FunctionWithParamsType;
  dropDownSelectorStyle?: any;
  dropDownMenuStyle?: any;
  searchInputContainerStyle?: any;
  onClickFunction?: FunctionType;
  notRemovable?: any;
  icon?: any;
  iconColor?: any;
  iconSize?: any;
  textColoer?: any;
  textColoerForMenu?: any;
  singleEdge?: boolean;
  backgroundWithOpacityForMenu?: boolean;
  labelFixed?: any;
  translateValues?: boolean;
  textSize?: any;
  nonTextContent?: boolean;
  value: string | number;
  placeholderTextColor?: any;
};

export type UseDropDownProps = {
  items: GenericObject[];
  listLabel: string;
  listValue: string;
  defaultValue?: string | number;
  useLocalSearch?: boolean;
  onSelect: (item: any) => void;
  onSearch?: (text: string) => void;
  value: string | number;
};
