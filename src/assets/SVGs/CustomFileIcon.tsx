import Svg, { Path } from "react-native-svg"

export type PropsType = {
    size: number,
    color: string,
    style?: object
}
const CustomFileIcon = (props: PropsType) => {
    return (




        <Svg
            fill="none"
            height={props.size}
            fontSize={props.size}
            width={props.size}
            style={props.style}
            viewBox="0 0 24 24"
        >
            <Path
                stroke={props.color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={.2}
                d="M21 11v4.8c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C19.48 19 18.92 19 17.8 19H6.2c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C3 17.48 3 16.92 3 15.8V8.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C4.52 5 5.08 5 6.2 5H15m6 6-6-6m6 6h-4.4c-.56 0-.84 0-1.054-.109a1 1 0 0 1-.437-.437C15 10.24 15 9.96 15 9.4V5"
            />
        </Svg>



    );
};

export default CustomFileIcon;





{/* <Svg

height={props.size}
fontSize={props.size}
width={props.size}
style={props.style}
viewBox="0 0 48 64"
{...props}
>
<G fill="none" stroke={props.color} strokeWidth={1}>
  <Path  d="M47 58.9V61c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h24.9L47 19.1v41.4" />
  <Path d="M47 19.9H30c-1.1 0-2-.9-2-2V2" />
</G>
</Svg> */}