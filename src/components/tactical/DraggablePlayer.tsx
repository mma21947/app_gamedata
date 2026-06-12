import React, { useRef } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import { TacticalPlayer } from '../../types/tactical';

interface Props {
  player: TacticalPlayer;
  canvasWidth: number;
  canvasHeight: number;
  enabled: boolean;
  onMove: (id: string, x: number, y: number) => void;
}

const PLAYER_SIZE = 44;

export function DraggablePlayer({ player, canvasWidth, canvasHeight, enabled, onMove }: Props) {
  const pan = useRef(new Animated.ValueXY({
    x: player.x * canvasWidth - PLAYER_SIZE / 2,
    y: player.y * canvasHeight - PLAYER_SIZE / 2,
  })).current;

  // Sync if player position changes from outside
  React.useEffect(() => {
    pan.setValue({
      x: player.x * canvasWidth - PLAYER_SIZE / 2,
      y: player.y * canvasHeight - PLAYER_SIZE / 2,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasWidth, canvasHeight]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => enabled,
      onMoveShouldSetPanResponder: () => enabled,
      onPanResponderGrant: () => {
        pan.setOffset({ x: (pan.x as any)._value, y: (pan.y as any)._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
        const rawX = (pan.x as any)._value + PLAYER_SIZE / 2;
        const rawY = (pan.y as any)._value + PLAYER_SIZE / 2;
        const clampedX = Math.min(Math.max(rawX, 0), canvasWidth);
        const clampedY = Math.min(Math.max(rawY, 0), canvasHeight);
        onMove(player.id, clampedX / canvasWidth, clampedY / canvasHeight);
      },
    })
  ).current;

  const isHome = player.teamType === 'home';

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: pan.getTranslateTransform() },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={[
        styles.circle,
        isHome ? styles.homeCircle : styles.opponentCircle,
      ]}>
        <Text style={styles.number}>{player.number || '?'}</Text>
      </View>
      <Text style={styles.name} numberOfLines={1}>{player.name.split(' ')[0]}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    width: PLAYER_SIZE + 16,
  },
  circle: {
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    borderRadius: PLAYER_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
  },
  homeCircle: {
    backgroundColor: '#1d4ed8cc',
    borderColor: '#93c5fd',
    borderStyle: 'solid',
  },
  opponentCircle: {
    backgroundColor: '#b91c1ccc',
    borderColor: '#fca5a5',
    borderStyle: 'dashed',
  },
  number: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  name: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    maxWidth: PLAYER_SIZE + 16,
    textAlign: 'center',
  },
});
