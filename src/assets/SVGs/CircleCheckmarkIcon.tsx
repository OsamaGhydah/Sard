import Svg, { Ellipse, Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const CircleCheckmarkIcon = (props: PropsType) => {
    return (
        <Svg
            height={props.size}
            fontSize={props.size}
            width={props.size}
            style={props.style}
            fill="none"
            viewBox="0 0 199 194"
            {...props}
        >
            <Ellipse
                cx={99.417}
                cy={97.062}
                fill="#8BD4F0"
                fillOpacity={0.2}
                rx={99.242}
                ry={96.87}
            />
            <Ellipse
                cx={98.895}
                cy={97.292}
                fill="#6BB2CE"
                fillOpacity={0.2}
                rx={85.903}
                ry={83.537}
            />
            <Ellipse cx={98.895} cy={96.603} fill="#1EA0DA" rx={72.525} ry={67.882} />
            <Path
                stroke="#fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M98.894 119.937c12.834 0 23.334-10.5 23.334-23.334 0-12.833-10.5-23.333-23.334-23.333-12.833 0-23.333 10.5-23.333 23.333 0 12.834 10.5 23.334 23.333 23.334Z"
            />
            <Path
                stroke="#fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="m88.978 96.603 6.603 6.604L108.811 90"
            />
        </Svg>
    )
}

export default CircleCheckmarkIcon;


