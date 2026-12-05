import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const EllipsisIcon = (props: PropsType) => {
    return (
        <Svg 
            height={props.size}
            fontSize={props.size}
            width={props.size}
            style={props.style}
            viewBox="0 0 128 512">
            <Path fill={props.color} d="M64 360a56 56 0 1 0 0 112 56 56 0 1 0 0-112zm0-160a56 56 0 1 0 0 112 56 56 0 1 0 0-112zM120 96A56 56 0 1 0 8 96a56 56 0 1 0 112 0z" />
        </Svg>)
}

export default EllipsisIcon;


