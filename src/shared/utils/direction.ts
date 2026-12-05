type Side = 'left' | 'right' | 'horizontal';

export const marginFor = (side: Side, value: number, isRTL: boolean) => {
  switch (side) {
    case 'left':
      return {[isRTL ? 'marginRight' : 'marginLeft']: value};
    case 'right':
      return {[isRTL ? 'marginLeft' : 'marginRight']: value};
    case 'horizontal':
      return {
        marginLeft: isRTL ? 0 : value,
        marginRight: isRTL ? value : 0,
      };
    default:
      return {};
  }
};

export const paddingFor = (side: Side, value: number, isRTL: boolean) => {
  switch (side) {
    case 'left':
      return {[isRTL ? 'paddingRight' : 'paddingLeft']: value};
    case 'right':
      return {[isRTL ? 'paddingLeft' : 'paddingRight']: value};
    case 'horizontal':
      return {
        paddingLeft: isRTL ? 0 : value,
        paddingRight: isRTL ? value : 0,
      };
    default:
      return {};
  }
};
