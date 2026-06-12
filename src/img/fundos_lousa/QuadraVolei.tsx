import React from 'react';
import Svg, { Rect, Line, G } from 'react-native-svg';

export function QuadraVolei({ width, height }: { width: number; height: number }) {
  // viewBox original: 0 0 1567 980
  return (
    <Svg width={width} height={height} viewBox="0 0 1567 980" preserveAspectRatio="xMidYMid meet">
      {/* Fundo azul */}
      <Rect x="0" y="0" width="1567" height="980" fill="#0b79a8" />

      {/* Linhas tracejadas externas */}
      <Line x1="605" y1="89" x2="605" y2="197" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="995" y1="89" x2="995" y2="197" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="605" y1="803" x2="605" y2="887" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="995" y1="803" x2="995" y2="887" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="192" y1="208" x2="213" y2="208" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="1387" y1="208" x2="1409" y2="208" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="192" y1="789" x2="213" y2="789" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />
      <Line x1="1387" y1="789" x2="1409" y2="789" stroke="#eef2ed" strokeWidth="6" strokeDasharray="12 23" />

      {/* Quadra laranja */}
      <Rect x="214" y="209" width="1170" height="580" fill="#f6905b" />

      {/* Linhas da quadra */}
      <Rect x="214" y="209" width="1170" height="580" fill="none" stroke="#eef2ed" strokeWidth="6" strokeLinecap="square" />
      <Line x1="605" y1="209" x2="605" y2="789" stroke="#eef2ed" strokeWidth="6" strokeLinecap="square" />
      <Line x1="995" y1="209" x2="995" y2="789" stroke="#eef2ed" strokeWidth="6" strokeLinecap="square" />

      {/* Faixas da rede */}
      <Line x1="801" y1="209" x2="801" y2="789" stroke="#eef2ed" strokeWidth="6" strokeLinecap="square" />
      <Line x1="826" y1="209" x2="826" y2="789" stroke="#eef2ed" strokeWidth="6" strokeLinecap="square" />

      {/* Rede */}
      <G>
        {/* Postes */}
        <Line x1="800" y1="114" x2="826" y2="76" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <Line x1="826" y1="76" x2="826" y2="896" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <Line x1="800" y1="114" x2="809" y2="860" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <Line x1="809" y1="860" x2="826" y2="896" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <Line x1="791" y1="124" x2="800" y2="114" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        <Line x1="792" y1="845" x2="809" y2="860" stroke="#d7ddd8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />

        {/* Malha da rede */}
        {[
          [800.0, 114.0, 809.0, 860.0], [805.2, 106.4, 812.4, 867.2], [810.4, 98.8, 815.8, 874.4],
          [815.6, 91.2, 819.2, 881.6], [820.8, 83.6, 822.6, 888.8], [826.0, 76.0, 826.0, 896.0],
          [800.3, 141.6, 826.0, 106.4], [800.7, 169.3, 826.0, 136.7], [801.0, 196.9, 826.0, 167.1],
          [801.3, 224.5, 826.0, 197.5], [801.7, 252.1, 826.0, 227.9], [802.0, 279.8, 826.0, 258.2],
          [802.3, 307.4, 826.0, 288.6], [802.7, 335.0, 826.0, 319.0], [803.0, 362.7, 826.0, 349.3],
          [803.3, 390.3, 826.0, 379.7], [803.7, 417.9, 826.0, 410.1], [804.0, 445.6, 826.0, 440.4],
          [804.3, 473.2, 826.0, 470.8], [804.7, 500.8, 826.0, 501.2], [805.0, 528.4, 826.0, 531.6],
          [805.3, 556.1, 826.0, 561.9], [805.7, 583.7, 826.0, 592.3], [806.0, 611.3, 826.0, 622.7],
          [806.3, 639.0, 826.0, 653.0], [806.7, 666.6, 826.0, 683.4], [807.0, 694.2, 826.0, 713.8],
          [807.3, 721.9, 826.0, 744.1], [807.7, 749.5, 826.0, 774.5], [808.0, 777.1, 826.0, 804.9],
          [808.3, 804.7, 826.0, 835.3], [808.7, 832.4, 826.0, 865.6],
        ].map(([x1, y1, x2, y2], i) => (
          <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e5ebe6" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        ))}
      </G>
    </Svg>
  );
}
