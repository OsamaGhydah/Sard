import Svg, { Path, Circle } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const PriceTagIcon = (props: PropsType) => {
    return (
        <Svg
            height={props.size}
            width={props.size}
            style={props.style}
            viewBox="-8 -8 40 40"
            fill="none">
            <Path
                d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0l-7.17-7.17a2 2 0 0 1-.58-1.41V4a1 1 0 0 1 1-1h7.99a2 2 0 0 1 1.42.59l7.34 7.34a2 2 0 0 1 0 3.48Z"
                stroke={props.color}
                strokeWidth={1.5}
                strokeLinejoin="round"
                strokeLinecap="round"
            />
            <Circle
                cx={7.3}
                cy={7.3}
                r={1.3}
                stroke={props.color}
                strokeWidth={1.5}
            />
            <Path
                d="M14.7 9.55c-.42-.42-1.1-.42-1.52 0-.42.42-.42 1.1 0 1.52l1.32 1.32c.42.42.42 1.1 0 1.52-.42.42-1.1.42-1.52 0M13.94 8.4v.8M13.94 14.7v.8"
                stroke={props.color}
                strokeWidth={1.3}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    )
}

export default PriceTagIcon;
