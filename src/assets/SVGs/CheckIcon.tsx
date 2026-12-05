import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const CheckIcon = (props: PropsType) => {
    return (
        


<Svg   height={props.size}
        fontSize={props.size}
        width={props.size}
        style={props.style}
         viewBox="0 0 448 512"><Path   fill={props.color} d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/></Svg>
    )
}

export default CheckIcon;


