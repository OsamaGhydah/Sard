import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const PlusIcon = (props: PropsType) => {
    return (
        
        <Svg 
         height={props.size}
        fontSize={props.size}
        width={props.size}
        style={props.style} viewBox="0 0 448 512">
            <Path fill={props.color} d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H400c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z"/></Svg>
    )
}

export default PlusIcon;


