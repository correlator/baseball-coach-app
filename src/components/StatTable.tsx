import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

interface Props {
  headers: string[];
  rows: (string | number)[][];
  title?: string;
}

export default function StatTable({ headers, rows, title }: Props) {
  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={[styles.row, styles.headerRow]}>
            {headers.map((h, i) => (
              <View key={i} style={[styles.cell, i === 0 && styles.firstCell]}>
                <Text style={styles.headerText}>{h}</Text>
              </View>
            ))}
          </View>
          {rows.map((row, ri) => (
            <View key={ri} style={[styles.row, ri % 2 === 1 && styles.altRow]}>
              {row.map((val, ci) => (
                <View key={ci} style={[styles.cell, ci === 0 && styles.firstCell]}>
                  <Text style={[styles.cellText, ci === 0 && styles.firstCellText]}>{val}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 8,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    padding: 12,
    paddingBottom: 4,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerRow: {
    backgroundColor: '#1a1a2e',
  },
  altRow: {
    backgroundColor: '#f9f9f9',
  },
  cell: {
    width: 55,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstCell: {
    width: 100,
    alignItems: 'flex-start',
    paddingLeft: 12,
  },
  headerText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  cellText: {
    fontSize: 12,
    color: '#333',
  },
  firstCellText: {
    fontWeight: '600',
  },
});
