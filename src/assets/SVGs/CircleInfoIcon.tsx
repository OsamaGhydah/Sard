import Svg, { Path } from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};
const CircleInfoIcon = (props: PropsType) => {
  return (

    <Svg
      height={props.size}
      fontSize={props.size}
      width={props.size}
      style={props.style} viewBox="0 0 512 512" {...props}>
      <Path fill={props.color} d="M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zm-40-176h24v-64h-24c-13.3 0-24-10.7-24-24s10.7-24 24-24h48c13.3 0 24 10.7 24 24v88h8c13.3 0 24 10.7 24 24s-10.7 24-24 24h-80c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z" />
    </Svg>
  )

};

export default CircleInfoIcon;
