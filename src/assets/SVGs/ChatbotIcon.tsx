import Svg, { Path, Rect } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const ChatbotIcon = (props: PropsType) => {
    return (
        <Svg
            height={props.size}
            fontSize={props.size}
            width={props.size}
            style={props.style}
            viewBox="0 0 61 61"
            fill="none"
            {...props}>
            <Path
                stroke="#FFFFF3"
                strokeLinecap="round"
                strokeOpacity={0.953}
                strokeWidth={2}
                d="M22.974 18.458c-4.591 2.596-7.69 7.523-7.69 13.174 0 8.353 6.772 15.125 15.125 15.125 8.354 0 15.125-6.772 15.125-15.125 0-7.62-5.635-13.924-12.965-14.972"
            />
            <Path
                fill="#FFFFF3"
                fillOpacity={0.953}
                d="M34.53 16.201v1a1 1 0 0 0 .8-1.6l-.8.6Zm-4.887 9.778v1a1 1 0 0 0 .8-1.6l-.8.6Zm-1.222-3.667h1a5.11 5.11 0 0 1 5.11-5.11v-2a7.11 7.11 0 0 0-7.11 7.11h1Zm1.222 3.667.8-.6a5.084 5.084 0 0 1-1.022-3.067h-2c0 1.6.53 3.079 1.422 4.267l.8-.6Zm0 0v-1h-.001v2-1Zm-.002 0v-1a5.11 5.11 0 0 1-5.11-5.111h-2a7.11 7.11 0 0 0 7.11 7.11v-1Zm-6.11-6.111h1a5.11 5.11 0 0 1 5.11-5.111v-2a7.11 7.11 0 0 0-7.11 7.11h1Zm6.11-6.111v1c1.672 0 3.156.801 4.09 2.045l.8-.6.799-.601a7.101 7.101 0 0 0-5.689-2.844v1Z"
            />
            <Path
                stroke="#FFFFF3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={0.953}
                strokeWidth={2}
                d="M34.536 30.256s1.375-1.375 3.438-1.375c2.062 0 3.437 1.375 3.437 1.375M20.784 30.256s1.375-1.375 3.438-1.375c2.062 0 3.437 1.375 3.437 1.375M34.536 38.506s-1.375 1.375-3.437 1.375c-2.063 0-3.438-1.375-3.438-1.375"
            />
            <Rect
                width={4.95}
                height={8.25}
                x={45.535}
                y={27.507}
                stroke="#FFFFF3"
                strokeOpacity={0.953}
                strokeWidth={2}
                rx={2.475}
            />
            <Rect
                width={4.95}
                height={7.425}
                x={10.33}
                y={27.507}
                stroke="#FFFFF3"
                strokeOpacity={0.953}
                strokeWidth={2}
                rx={2.475}
            />
        </Svg>
    )
}

export default ChatbotIcon;


