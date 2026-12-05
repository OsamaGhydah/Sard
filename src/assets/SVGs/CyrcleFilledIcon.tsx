import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const CyrcleFilledIcon = (props: PropsType) => {
    return (
<Svg 
height={props.size}
fontSize={props.size}
width={props.size}
style={props.style}
viewBox="0 0 512 512"><Path fill={props.color}  d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512z"/></Svg>
    )
}
export default CyrcleFilledIcon;


