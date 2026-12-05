import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
export const FriendsListLoader = () => {
  // Dynamically get the screen width so it re-renders on orientation changes
  const { width } = useWindowDimensions();

  // We’ll assume each row is ~80px high
  const cardHeight = 80;
  const horizontalMargin = 16;
  // The “card” width is slightly narrower than the screen
  const cardWidth = width - horizontalMargin * 2;

  return (
    <View style={{ marginTop: 16 }}>
      {/* Render 6 skeleton rows (change the number as needed) */}
      {Array.from({ length: 6 }).map((_, index) => (
        <ContentLoader
          key={index}
          speed={2}
          width={width}
          height={cardHeight}
          viewBox={`0 0 ${width} ${cardHeight}`}
          backgroundColor="#f3f3f3"
          foregroundColor="#ecebeb"
          style={{ marginBottom: 16 }}>
          {/* Outer card shape (if your real items are “cards”).
              Adjust rx/ry for corner radius. Remove if you don't need a card. */}
          <Rect
            x={horizontalMargin}
            y="0"
            rx="8"
            ry="8"
            width={cardWidth}
            height={cardHeight}
          />

          {/* Circle for the avatar, 20px radius, centered vertically */}
          <Circle cx={horizontalMargin + 24} cy="40" r="20" />

          {/* First line for the user’s name, near top-left */}
          <Rect
            x={horizontalMargin + 56}
            y="18"
            rx="4"
            ry="4"
            width="140"
            height="12"
          />

          {/* Small line on the right for the “time” */}
          <Rect x={width - 80} y="18" rx="4" ry="4" width="50" height="12" />

          {/* Second line for the last message, near the middle */}
          <Rect
            x={horizontalMargin + 56}
            y="40"
            rx="4"
            ry="4"
            width="200"
            height="10"
          />
        </ContentLoader>
      ))}
    </View>
  );
};
