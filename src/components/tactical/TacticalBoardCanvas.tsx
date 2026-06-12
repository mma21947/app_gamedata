import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CampoFutebol } from '../../img/fundos_lousa/CampoFutebol';
import { QuadraVolei } from '../../img/fundos_lousa/QuadraVolei';
import { DrawingLayer } from './DrawingLayer';
import { DraggablePlayer } from './DraggablePlayer';
import { BoardMode, DrawingPath, TacticalPlayer, TacticalSport } from '../../types/tactical';

interface Props {
  sport: TacticalSport;
  players: TacticalPlayer[];
  drawings: DrawingPath[];
  mode: BoardMode;
  drawColor: string;
  canvasWidth: number;
  canvasHeight: number;
  onPlayerMove: (id: string, x: number, y: number) => void;
  onAddPath: (path: DrawingPath) => void;
  onErase: (id: string) => void;
}

export function TacticalBoardCanvas({
  sport, players, drawings, mode, drawColor,
  canvasWidth, canvasHeight, onPlayerMove, onAddPath, onErase,
}: Props) {
  function renderBackground() {
    switch (sport) {
      case 'volei':
        return <QuadraVolei width={canvasWidth} height={canvasHeight} />;
      case 'futebol':
      default:
        return <CampoFutebol width={canvasWidth} height={canvasHeight} />;
    }
  }

  return (
    <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
      {renderBackground()}

      <DrawingLayer
        width={canvasWidth}
        height={canvasHeight}
        mode={mode}
        paths={drawings}
        onAddPath={onAddPath}
        onErase={onErase}
        drawColor={drawColor}
      />

      {players.map(p => (
        <DraggablePlayer
          key={p.id}
          player={p}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          enabled={mode === 'move'}
          onMove={onPlayerMove}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    overflow: 'hidden',
    borderRadius: 8,
  },
});
