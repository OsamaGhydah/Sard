import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const CyrcleIcon = (props: PropsType) => {
    return (
<Svg 
height={props.size}
fontSize={props.size}
width={props.size}
style={props.style}
viewBox="0 0 512 512"><Path fill={props.color} d="M464 256A208 208 0 1 0 48 256a208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z"/></Svg>

    )
}

export default CyrcleIcon;


