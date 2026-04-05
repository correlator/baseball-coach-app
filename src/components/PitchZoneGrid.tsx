import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ZoneLocation, Pitch } from '../models/types';

interface Props {
  onSelectZone?: (zone: ZoneLocation) => void;
  pitches?: Pitch[];
  selectedZone?: ZoneLocation | null;
  readOnly?: boolean;
}

const ZONE_GRID: ZoneLocation[][] = [
  ['high-inside', 'high-middle', 'high-outside'],
  ['mid-inside', 'mid-middle', 'mid-outside'],
  ['low-inside', 'low-middle', 'low-outside'],
];

const ZONE_COLORS: Record<string, string> = {
  ball: '#2196F3',
  strike_looking: '#F44336',
  strike_swinging: '#FF9800',
  foul: '#9C27B0',
  hbp: '#E91E63',
  in_play: '#4CAF50',
};

export default function PitchZoneGrid({ onSelectZone, pitches = [], selectedZone, readOnly = false }: Props) {
  const pitchesInZone = (zone: ZoneLocation) =>
    pitches.filter(p => p.zone_location === zone);

  return (
    <View style={styles.container}>
      {/* Above zone */}
      <TouchableOpacity
        style={[styles.extraZone, selectedZone === 'above-zone' && styles.selected]}
        onPress={() => !readOnly && onSelectZone?.('above-zone')}
        disabled={readOnly}
      >
        <Text style={styles.extraText}>Above</Text>
        {renderDots(pitches.filter(p => p.zone_location === 'above-zone'))}
      </TouchableOpacity>

      {/* Strike zone 3x3 */}
      <View style={styles.strikeZone}>
        {ZONE_GRID.map((row, ri) => (
          <View key={ri} style={styles.zoneRow}>
            {row.map(zone => {
              const zonePitches = pitchesInZone(zone);
              return (
                <TouchableOpacity
                  key={zone}
                  style={[styles.zoneCell, selectedZone === zone && styles.selected]}
                  onPress={() => !readOnly && onSelectZone?.(zone)}
                  disabled={readOnly}
                >
                  {zonePitches.length > 0 ? (
                    renderDots(zonePitches)
                  ) : (
                    <Text style={styles.zoneLabel}>{zoneShortName(zone)}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Bounced */}
      <TouchableOpacity
        style={[styles.extraZone, selectedZone === 'bounced' && styles.selected]}
        onPress={() => !readOnly && onSelectZone?.('bounced')}
        disabled={readOnly}
      >
        <Text style={styles.extraText}>Bounced</Text>
        {renderDots(pitches.filter(p => p.zone_location === 'bounced'))}
      </TouchableOpacity>

      {/* Legend */}
      {pitches.length > 0 && (
        <View style={styles.legend}>
          {Object.entries(ZONE_COLORS).map(([call, color]) => (
            <View key={call} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: color }]} />
              <Text style={styles.legendText}>{call.replace('_', ' ')}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function renderDots(pitches: Pitch[]) {
  return (
    <View style={styles.dotsContainer}>
      {pitches.slice(-6).map((p, i) => (
        <View
          key={i}
          style={[styles.dot, { backgroundColor: ZONE_COLORS[p.call] || '#999' }]}
        />
      ))}
    </View>
  );
}

function zoneShortName(zone: ZoneLocation): string {
  const map: Record<string, string> = {
    'high-inside': 'HI',
    'high-middle': 'HM',
    'high-outside': 'HO',
    'mid-inside': 'MI',
    'mid-middle': 'MM',
    'mid-outside': 'MO',
    'low-inside': 'LI',
    'low-middle': 'LM',
    'low-outside': 'LO',
  };
  return map[zone] || zone;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 8,
  },
  strikeZone: {
    borderWidth: 2,
    borderColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  zoneRow: {
    flexDirection: 'row',
  },
  zoneCell: {
    width: 64,
    height: 56,
    borderWidth: 0.5,
    borderColor: '#444',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  selected: {
    backgroundColor: '#BBDEFB',
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  zoneLabel: {
    color: '#999',
    fontSize: 11,
    fontWeight: '500',
  },
  extraZone: {
    width: 192,
    height: 32,
    backgroundColor: '#eee',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    flexDirection: 'row',
  },
  extraText: {
    color: '#666',
    fontSize: 12,
    marginRight: 4,
  },
  dotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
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
    fontSize: 9,
    color: '#666',
  },
});
