import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Pitch, ZoneLocation } from '../models/types';

interface Props {
  pitches: Pitch[];
  title?: string;
}

const ZONES: ZoneLocation[][] = [
  ['high-inside', 'high-middle', 'high-outside'],
  ['mid-inside', 'mid-middle', 'mid-outside'],
  ['low-inside', 'low-middle', 'low-outside'],
];

export default function HeatMap({ pitches, title }: Props) {
  // Count pitches per zone
  const counts: Record<string, number> = {};
  let maxCount = 0;

  for (const p of pitches) {
    if (p.zone_location) {
      counts[p.zone_location] = (counts[p.zone_location] || 0) + 1;
      maxCount = Math.max(maxCount, counts[p.zone_location]);
    }
  }

  const getColor = (zone: ZoneLocation): string => {
    const count = counts[zone] || 0;
    if (maxCount === 0) return 'rgba(0,0,255,0.05)';
    const intensity = count / maxCount;
    // Blue (cold) -> Red (hot)
    const r = Math.round(intensity * 255);
    const b = Math.round((1 - intensity) * 200);
    return `rgba(${r}, ${Math.round(intensity * 50)}, ${b}, ${0.2 + intensity * 0.6})`;
  };

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <View style={styles.grid}>
        {ZONES.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map(zone => (
              <View key={zone} style={[styles.cell, { backgroundColor: getColor(zone) }]}>
                <Text style={styles.countText}>{counts[zone] || 0}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.extraRow}>
        <View style={[styles.extraCell, { backgroundColor: getColor('above-zone' as any) }]}>
          <Text style={styles.extraLabel}>Above: {counts['above-zone'] || 0}</Text>
        </View>
        <View style={[styles.extraCell, { backgroundColor: getColor('bounced' as any) }]}>
          <Text style={styles.extraLabel}>Bounced: {counts['bounced'] || 0}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#333',
  },
  grid: {
    borderWidth: 2,
    borderColor: '#333',
    borderRadius: 4,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 56,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: '#666',
  },
  countText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 2,
  },
  extraRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  extraCell: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  extraLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowRadius: 1,
  },
});
