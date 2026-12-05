import Svg, {Path} from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};
const Uncheckedbox = (props: PropsType) => {
  return (
    <Svg
      height={props.size}
      fontSize={props.size}
      width={props.size}
      style={props.style}
      viewBox="0 0 448 512">
      <Path
        fill={props.color}
        d="M400 32H48C21.5 32 0 53.5 0 80v352c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V80c0-26.5-21.5-48-48-48zm-6 400H54c-3.3 0-6-2.7-6-6V86c0-3.3 2.7-6 6-6h340c3.3 0 6 2.7 6 6v340c0 3.3-2.7 6-6 6z"
      />
    </Svg>
  );
};

export default Uncheckedbox;
