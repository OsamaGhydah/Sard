import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const MinusIcon = (props: PropsType) => {
    return (
<Svg  
        height={props.size}
        fontSize={props.size}
        width={props.size}
        style={props.style}
         viewBox="0 0 448 512"><Path   fill={props.color} d="M432 256c0 17.7-14.3 32-32 32L48 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l352 0c17.7 0 32 14.3 32 32z"/></Svg>
    )
}

export default MinusIcon;


