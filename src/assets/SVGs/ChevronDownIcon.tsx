import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const ChevronDownIcon = (props: PropsType) => {
    return (
<Svg 
 height={props.size}
 fontSize={props.size}
 width={props.size}
 style={props.style}viewBox="0 0 512 512"><Path   fill={props.color} d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></Svg>
    )
}

export default ChevronDownIcon;


