import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const UserIcon = (props: PropsType) => {
    return (
<Svg 
height={props.size}
fontSize={props.size}
width={props.size}
style={props.style}
viewBox="0 0 448 512"><Path fill={props.color} d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z"/></Svg>

    )
}

export default UserIcon;


