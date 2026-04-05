import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AtBat, HitLocation } from '../models/types';

interface Props {
  atBats: AtBat[];
  width?: number;
  height?: number;
}

const LOCATION_COORDS: Record<HitLocation, { x: number; y: number }> = {
  'left-line': { x: 0.12, y: 0.2 },
  'left-field': { x: 0.2, y: 0.15 },
  'left-center': { x: 0.32, y: 0.1 },
  'center': { x: 0.5, y: 0.05 },
  'right-center': { x: 0.68, y: 0.1 },
  'right-field': { x: 0.8, y: 0.15 },
  'right-line': { x: 0.88, y: 0.2 },
  'infield-left': { x: 0.3, y: 0.55 },
  'infield-center': { x: 0.5, y: 0.45 },
  'infield-right': { x: 0.7, y: 0.55 },
  'pitcher': { x: 0.5, y: 0.6 },
  'catcher': { x: 0.5, y: 0.85 },
};

const RESULT_COLORS: Record<string, string> = {
  single: '#4CAF50',
  double: '#2196F3',
  triple: '#FF9800',
  home_run: '#F44336',
  out: '#999',
  error: '#E91E63',
  fielders_choice: '#795548',
  sac_fly: '#9E9E9E',
  sac_bunt: '#607D8B',
  double_play: '#555',
};

export default function SprayChart({ atBats, width = 240, height = 180 }: Props) {
  const hitsWithLocation = atBats.filter(
    ab => ab.hit_location && ab.result && !['walk', 'hbp', 'strikeout_looking', 'strikeout_swinging'].includes(ab.result)
  );

  return (
    <View style={[styles.container, { width, height }]}>
      {/* Field background */}
      <View style={[styles.field, { width, height }]}>
        <View style={[styles.outfieldArc, { width: width * 0.8, height: height * 0.5, left: width * 0.1 }]} />

        {/* Plot hits */}
        {hitsWithLocation.map((ab, i) => {
          const coords = LOCATION_COORDS[ab.hit_location!];
          if (!coords) return null;
          const color = RESULT_COLORS[ab.result!] || '#999';
          return (
            <View
              key={i}
              style={[
                styles.hitDot,
                {
                  left: coords.x * width - 5,
                  top: coords.y * height - 5,
                  backgroundColor: color,
                },
              ]}
            />
          );
        })}

        {/* Home plate */}
        <View style={[styles.homePlate, { left: width / 2 - 5, top: height - 15 }]} />
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {['single', 'double', 'triple', 'home_run', 'out'].map(r => (
          <View key={r} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: RESULT_COLORS[r] }]} />
            <Text style={styles.legendText}>{r === 'home_run' ? 'HR' : r.charAt(0).toUpperCase() + r.slice(1)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  field: {
    backgroundColor: '#2E7D32',
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    position: 'relative',
    overflow: 'hidden',
  },
  outfieldArc: {
    position: 'absolute',
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    backgroundColor: '#388E3C',
    top: 10,
  },
  hitDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  homePlate: {
    position: 'absolute',
    width: 10,
    height: 10,
    backgroundColor: '#fff',
    transform: [{ rotate: '45deg' }],
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
    gap: 8,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 3,
  },
  legendText: {
    fontSize: 10,
    color: '#666',
  },
});
