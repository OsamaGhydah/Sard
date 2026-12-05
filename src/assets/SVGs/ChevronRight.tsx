import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const ChevronRight = (props: PropsType) => {
    return (
<Svg 
height={props.size}
fontSize={props.size}
width={props.size}
style={props.style}
viewBox="0 0 320 512"><Path fill={props.color} d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256 73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></Svg>
    )
}

export default ChevronRight;


