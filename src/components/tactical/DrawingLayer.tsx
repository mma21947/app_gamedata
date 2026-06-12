import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Defs, Marker, Line } from 'react-native-svg';
import { BoardMode, DrawingPath, TacticalPoint } from '../../types/tactical';

interface Props {
  width: number;
  height: number;
  mode: BoardMode;
  paths: DrawingPath[];
  onAddPath: (path: DrawingPath) => void;
  onErase: (id: string) => void;
  drawColor: string;
}

export function DrawingLayer({ width, height, mode, paths, onAddPath, onErase, drawColor }: Props) {
  const currentPoints = useRef<TacticalPoint[]>([]);
  const isDrawing = useRef(false);

  function pointsToD(points: TacticalPoint[]): string {
    if (points.length < 2) return '';
    return points.reduce((acc, p, i) =>
      i === 0 ? `M${p.x},${p.y}` : `${acc} L${p.x},${p.y}`, '');
  }

  function arrowEndPoints(points: TacticalPoint[]) {
    if (points.length < 2) return null;
    const start = points[0];
    const end = points[points.length - 1];
    return { start, end };
  }

  function handleTouchStart(evt: any) {
    if (mode !== 'draw' && mode !== 'arrow') return;
    const touch = evt.nativeEvent.touches[0];
    currentPoints.current = [{ x: touch.locationX, y: touch.locationY }];
    isDrawing.current = true;
  }

  function handleTouchMove(evt: any) {
    if (!isDrawing.current) return;
    if (mode !== 'draw' && mode !== 'arrow') return;
    const touch = evt.nativeEvent.touches[0];
    currentPoints.current = [
      ...currentPoints.current,
      { x: touch.locationX, y: touch.locationY },
    ];
  }

  function handleTouchEnd() {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const pts = currentPoints.current;
    if (pts.length < 2) return;
    const newPath: DrawingPath = {
      id: Date.now().toString(),
      type: mode === 'arrow' ? 'arrow' : 'free',
      points: pts,
      color: drawColor,
      strokeWidth: 4,
    };
    onAddPath(newPath);
    currentPoints.current = [];
  }

  const canDraw = mode === 'draw' || mode === 'arrow';

  return (
    <View
      style={[StyleSheet.absoluteFill, { width, height }]}
      onStartShouldSetResponder={() => canDraw}
      onMoveShouldSetResponder={() => canDraw}
      onResponderGrant={handleTouchStart}
      onResponderMove={handleTouchMove}
      onResponderRelease={handleTouchEnd}
      pointerEvents={mode === 'move' ? 'none' : 'auto'}
    >
      <Svg width={width} height={height}>
        <Defs>
          <Marker
            id="arrowhead"
            markerWidth="8"
            markerHeight="6"
            refX="8"
            refY="3"
            orient="auto"
          >
            <Path d="M0,0 L8,3 L0,6 Z" fill={drawColor} />
          </Marker>
        </Defs>
        {paths.map(p => {
          if (p.type === 'free') {
            return (
              <Path
                key={p.id}
                d={pointsToD(p.points)}
                stroke={p.color}
                strokeWidth={p.strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                onPress={() => mode === 'erase' && onErase(p.id)}
              />
            );
          }
          // arrow
          const ends = arrowEndPoints(p.points);
          if (!ends) return null;
          return (
            <Line
              key={p.id}
              x1={ends.start.x}
              y1={ends.start.y}
              x2={ends.end.x}
              y2={ends.end.y}
              stroke={p.color}
              strokeWidth={p.strokeWidth}
              markerEnd="url(#arrowhead)"
              onPress={() => mode === 'erase' && onErase(p.id)}
            />
          );
        })}
      </Svg>
    </View>
  );
}
