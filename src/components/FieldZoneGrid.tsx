import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { HitLocation } from '../models/types';

interface Props {
  onSelectLocation?: (loc: HitLocation) => void;
  selectedLocation?: HitLocation | null;
}

const OUTFIELD_ZONES: { loc: HitLocation; label: string; angle: number; radius: number }[] = [
  { loc: 'left-line', label: 'LL', angle: -60, radius: 90 },
  { loc: 'left-field', label: 'LF', angle: -45, radius: 95 },
  { loc: 'left-center', label: 'LC', angle: -22, radius: 95 },
  { loc: 'center', label: 'CF', angle: 0, radius: 100 },
  { loc: 'right-center', label: 'RC', angle: 22, radius: 95 },
  { loc: 'right-field', label: 'RF', angle: 45, radius: 95 },
  { loc: 'right-line', label: 'RL', angle: 60, radius: 90 },
];

const INFIELD_ZONES: { loc: HitLocation; label: string; angle: number; radius: number }[] = [
  { loc: 'infield-left', label: 'IF-L', angle: -35, radius: 45 },
  { loc: 'pitcher', label: 'P', angle: 0, radius: 40 },
  { loc: 'infield-center', label: 'IF-C', angle: 0, radius: 55 },
  { loc: 'infield-right', label: 'IF-R', angle: 35, radius: 45 },
  { loc: 'catcher', label: 'C', angle: 0, radius: 15 },
];

export default function FieldZoneGrid({ onSelectLocation, selectedLocation }: Props) {
  const centerX = 120;
  const centerY = 140;

  const getPos = (angle: number, radius: number) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return {
      left: centerX + Math.cos(rad) * radius - 18,
      top: centerY + Math.sin(rad) * radius - 14,
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        {/* Outfield arc (visual) */}
        <View style={styles.outfieldArc} />
        <View style={styles.infieldDiamond} />

        {OUTFIELD_ZONES.map(z => {
          const pos = getPos(z.angle, z.radius);
          return (
            <TouchableOpacity
              key={z.loc}
              style={[
                styles.zone,
                { left: pos.left, top: pos.top },
                selectedLocation === z.loc && styles.zoneSelected,
              ]}
              onPress={() => onSelectLocation?.(z.loc)}
            >
              <Text style={styles.zoneText}>{z.label}</Text>
            </TouchableOpacity>
          );
        })}

        {INFIELD_ZONES.map(z => {
          const pos = getPos(z.angle, z.radius);
          return (
            <TouchableOpacity
              key={z.loc}
              style={[
                styles.zone,
                styles.infieldZone,
                { left: pos.left, top: pos.top },
                selectedLocation === z.loc && styles.zoneSelected,
              ]}
              onPress={() => onSelectLocation?.(z.loc)}
            >
              <Text style={styles.zoneText}>{z.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 8,
  },
  field: {
    width: 240,
    height: 160,
    position: 'relative',
    backgroundColor: '#2E7D32',
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    overflow: 'hidden',
  },
  outfieldArc: {
    position: 'absolute',
    width: 160,
    height: 80,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
    backgroundColor: '#388E3C',
    left: 40,
    top: 20,
  },
  infieldDiamond: {
    position: 'absolute',
    width: 60,
    height: 60,
    backgroundColor: '#8D6E63',
    transform: [{ rotate: '45deg' }],
    left: 90,
    top: 95,
    borderRadius: 4,
  },
  zone: {
    position: 'absolute',
    width: 36,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  infieldZone: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  zoneSelected: {
    backgroundColor: '#FFD700',
    borderColor: '#FFA000',
    borderWidth: 2,
  },
  zoneText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 2,
  },
});
