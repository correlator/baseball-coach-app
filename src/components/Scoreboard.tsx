import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LiveGameState } from '../models/types';

interface Props {
  state: LiveGameState;
  opponent: string;
  teamName: string;
}

export default function Scoreboard({ state, opponent, teamName }: Props) {
  const maxInnings = Math.max(state.inning, 9);
  const innings = Array.from({ length: maxInnings }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* Header row */}
          <View style={styles.row}>
            <View style={styles.teamCell}>
              <Text style={styles.headerText}>Team</Text>
            </View>
            {innings.map(i => (
              <View key={i} style={[styles.inningCell, state.inning === i && styles.activeInning]}>
                <Text style={styles.headerText}>{i}</Text>
              </View>
            ))}
            <View style={styles.totalCell}><Text style={styles.headerText}>R</Text></View>
            <View style={styles.totalCell}><Text style={styles.headerText}>H</Text></View>
            <View style={styles.totalCell}><Text style={styles.headerText}>E</Text></View>
          </View>

          {/* Away / Them */}
          <View style={styles.row}>
            <View style={styles.teamCell}>
              <Text style={styles.teamText} numberOfLines={1}>{opponent}</Text>
            </View>
            {innings.map(i => (
              <View key={i} style={[styles.inningCell, state.inning === i && state.half === 'top' && styles.activeInning]}>
                <Text style={styles.scoreText}>
                  {(state.inningScores.them[i - 1] ?? (i <= state.inning ? 0 : ''))}
                </Text>
              </View>
            ))}
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.scoreThem}</Text></View>
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.hitsThem}</Text></View>
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.errorsThem}</Text></View>
          </View>

          {/* Home / Us */}
          <View style={styles.row}>
            <View style={styles.teamCell}>
              <Text style={styles.teamText} numberOfLines={1}>{teamName}</Text>
            </View>
            {innings.map(i => (
              <View key={i} style={[styles.inningCell, state.inning === i && state.half === 'bottom' && styles.activeInning]}>
                <Text style={styles.scoreText}>
                  {(state.inningScores.us[i - 1] ?? (i < state.inning || (i === state.inning && state.half === 'bottom') ? 0 : ''))}
                </Text>
              </View>
            ))}
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.scoreUs}</Text></View>
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.hitsUs}</Text></View>
            <View style={styles.totalCell}><Text style={styles.totalText}>{state.errorsUs}</Text></View>
          </View>
        </View>
      </ScrollView>

      {/* Count display */}
      <View style={styles.countRow}>
        <View style={styles.countItem}>
          <Text style={styles.countLabel}>INN</Text>
          <Text style={styles.countValue}>{state.half === 'top' ? '\u25B2' : '\u25BC'} {state.inning}</Text>
        </View>
        <View style={styles.countItem}>
          <Text style={styles.countLabel}>OUTS</Text>
          <View style={styles.outsRow}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.outDot, i < state.outs && styles.outDotFilled]} />
            ))}
          </View>
        </View>
        <View style={styles.countItem}>
          <Text style={styles.countLabel}>COUNT</Text>
          <Text style={styles.countValue}>{state.balls}-{state.strikes}</Text>
        </View>
        <View style={styles.countItem}>
          <Text style={styles.countLabel}>BASES</Text>
          <View style={styles.diamond}>
            <View style={[styles.base, styles.baseSecond, state.runners.second != null && styles.baseFilled]} />
            <View style={styles.baseRow}>
              <View style={[styles.base, styles.baseThird, state.runners.third != null && styles.baseFilled]} />
              <View style={[styles.base, styles.baseFirst, state.runners.first != null && styles.baseFilled]} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 8,
    margin: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamCell: {
    width: 70,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  inningCell: {
    width: 28,
    alignItems: 'center',
    paddingVertical: 4,
  },
  activeInning: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
  },
  totalCell: {
    width: 32,
    alignItems: 'center',
    paddingVertical: 4,
    borderLeftWidth: 1,
    borderLeftColor: '#444',
  },
  headerText: {
    color: '#aaa',
    fontSize: 11,
    fontWeight: '600',
  },
  teamText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  scoreText: {
    color: '#fff',
    fontSize: 13,
  },
  totalText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  countItem: {
    alignItems: 'center',
  },
  countLabel: {
    color: '#888',
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
  },
  countValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  outsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  outDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: 'transparent',
  },
  outDotFilled: {
    backgroundColor: '#FFD700',
  },
  diamond: {
    alignItems: 'center',
    width: 36,
    height: 30,
  },
  baseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 30,
  },
  base: {
    width: 12,
    height: 12,
    transform: [{ rotate: '45deg' }],
    borderWidth: 1.5,
    borderColor: '#FFD700',
    backgroundColor: 'transparent',
  },
  baseFilled: {
    backgroundColor: '#FFD700',
  },
  baseFirst: {},
  baseSecond: {
    marginBottom: -2,
  },
  baseThird: {},
});
