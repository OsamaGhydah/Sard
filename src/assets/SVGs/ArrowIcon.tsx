import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object,
}
const ArrowIcon = (props: PropsType) => {
    return (
        <Svg
            height={props.size}
            fontSize={props.size}
            width={props.size}
            style={[{transform:[{rotateZ:"90deg"}]},props.style]}
            viewBox="0 0 384 512">
            <Path fill={props.color} d="M169.4 470.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 370.8 224 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 306.7L54.6 265.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/>
           </Svg>
    )
}

export default ArrowIcon;