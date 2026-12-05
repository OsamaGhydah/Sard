import * as React from 'react';
import Svg, {Circle, Path, Rect, Text} from 'react-native-svg';

export type PropsType = {
  size: number;
  /** White glyph color (bubble + Ai text). */
  color?: string;
  /** Matches the button background so cutouts look punched-through. */
  cutoutColor?: string;
  style?: object;
};

/**
 * AI chat mark: rounded speech bubble with 3 text lines and overlapping "Ai".
 * Matches the product FAB artwork exactly.
 */
const AiChatIcon = ({
  size,
  color = '#FFFFFF',
  cutoutColor = '#1EA0DA',
  style,
}: PropsType) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 72 72"
    style={style}
    fill="none">
    {/* Rounded chat bubble with bottom-left tail */}
    <Path
      fill={color}
      d="M14 8h32c6.627 0 12 5.373 12 12v18c0 6.627-5.373 12-12 12H30.5L18 62c-1.4 1.05-3.4.05-3.4-1.7V50H14c-6.627 0-12-5.373-12-12V20c0-6.627 5.373-12 12-12Z"
    />

    {/* Message lines (cutouts) */}
    <Rect x={20} y={20} width={24} height={3.5} rx={1.75} fill={cutoutColor} />
    <Rect x={20} y={28.5} width={19} height={3.5} rx={1.75} fill={cutoutColor} />
    <Rect x={20} y={37} width={14} height={3.5} rx={1.75} fill={cutoutColor} />

    {/* Soft circular space so Ai sits over the bubble corner */}
    <Circle cx={54} cy={52} r={18} fill={cutoutColor} />

    <Text
      x={54}
      y={59}
      fill={color}
      fontSize={24}
      fontWeight="700"
      textAnchor="middle">
      Ai
    </Text>
  </Svg>
);

export default AiChatIcon;
