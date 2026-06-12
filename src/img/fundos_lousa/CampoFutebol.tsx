import React from 'react';
import Svg, {
  Rect, Line, Circle, Path, G, Defs, ClipPath,
} from 'react-native-svg';

export function CampoFutebol({ width, height }: { width: number; height: number }) {
  // viewBox original: 0 0 1920 1047
  return (
    <Svg width={width} height={height} viewBox="0 0 1920 1047" preserveAspectRatio="xMidYMid meet">
      <Defs>
        <ClipPath id="pitchClip">
          <Rect x="155" y="112" width="1609" height="822" />
        </ClipPath>
        <ClipPath id="leftArcClip">
          <Rect x="352" y="322" width="120" height="400" />
        </ClipPath>
        <ClipPath id="rightArcClip">
          <Rect x="1447" y="322" width="120" height="400" />
        </ClipPath>
      </Defs>

      {/* Fundo geral */}
      <Rect x="0" y="0" width="1920" height="1047" fill="#388e3c" />

      {/* Listras do gramado */}
      <G clipPath="url(#pitchClip)">
        <Rect x="155" y="112" width="1609" height="822" fill="#3a9141" />
        {[
          [155.00, '#3a9141'], [244.39, '#52a944'], [333.78, '#3a9141'], [423.17, '#52a944'],
          [512.56, '#3a9141'], [601.94, '#52a944'], [691.33, '#3a9141'], [780.72, '#52a944'],
          [870.11, '#3a9141'], [959.50, '#52a944'], [1048.89, '#3a9141'], [1138.28, '#52a944'],
          [1227.67, '#3a9141'], [1317.06, '#52a944'], [1406.44, '#3a9141'], [1495.83, '#52a944'],
          [1585.22, '#3a9141'], [1674.61, '#52a944'],
        ].map(([x, fill], i) => (
          <Rect key={i} x={x as number} y="112" width="90.39" height="822" fill={fill as string} />
        ))}
      </G>

      {/* Linhas do campo */}
      <Rect x="155" y="112" width="1609" height="822" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />
      <Line x1="959.5" y1="112" x2="959.5" y2="934" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />
      <Circle cx="959.5" cy="523" r="114" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      <Circle cx="959.5" cy="523" r="22" fill="#f1f1f1" />

      {/* Áreas grandes */}
      <Rect x="155" y="322" width="197" height="400" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />
      <Rect x="1567" y="322" width="197" height="400" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />

      {/* Áreas pequenas */}
      <Rect x="155" y="434" width="67" height="178" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />
      <Rect x="1697" y="434" width="67" height="178" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />

      {/* Gols */}
      <Rect x="125" y="459" width="30" height="127" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />
      <Rect x="1764" y="459" width="30" height="127" fill="none" stroke="#f1f1f1" strokeWidth="6" strokeLinecap="square" />

      {/* Arcos das áreas */}
      <G clipPath="url(#leftArcClip)">
        <Circle cx="352" cy="523" r="67" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      </G>
      <G clipPath="url(#rightArcClip)">
        <Circle cx="1567" cy="523" r="67" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      </G>

      {/* Cantos */}
      <Path d="M 155 196 A 84 84 0 0 0 239 112" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      <Path d="M 1764 196 A 84 84 0 0 1 1680 112" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      <Path d="M 155 850 A 84 84 0 0 1 239 934" fill="none" stroke="#f1f1f1" strokeWidth="6" />
      <Path d="M 1764 850 A 84 84 0 0 0 1680 934" fill="none" stroke="#f1f1f1" strokeWidth="6" />
    </Svg>
  );
}
