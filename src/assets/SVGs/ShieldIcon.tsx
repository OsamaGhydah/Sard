import Svg, { Path } from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};
const ShieldIcon = (props: PropsType) => {
  return (
    <Svg
      fill={props.color}
      fontSize={props.size}
      width={props.size}
      height={props.size}
      style={props.style}
      viewBox="0 0 24 24"
      {...props}
    >
      <Path d="M19.63,3.65a1,1,0,0,0-.84-.2,8,8,0,0,1-6.22-1.27,1,1,0,0,0-1.14,0A8,8,0,0,1,5.21,3.45a1,1,0,0,0-.84.2A1,1,0,0,0,4,4.43v7.45a9,9,0,0,0,3.77,7.33l3.65,2.6a1,1,0,0,0,1.16,0l3.65-2.6A9,9,0,0,0,20,11.88V4.43A1,1,0,0,0,19.63,3.65ZM18,11.88a7,7,0,0,1-2.93,5.7L12,19.77,8.93,17.58A7,7,0,0,1,6,11.88V5.58a10,10,0,0,0,6-1.39,10,10,0,0,0,6,1.39Z" />
    </Svg>
  );
};

export default ShieldIcon;
