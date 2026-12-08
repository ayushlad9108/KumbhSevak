/**
 * KumbhSevak UI — Demo Mode Banner
 * Always displayed to clearly label simulated data.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants/Colors';

export function DemoBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.icon}>⚠️</Text>
      <Text style={styles.text}>
        DEMO MODE — Volunteer locations and data are simulated. Not real live tracking.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF8E1',
    borderBottomWidth: 1,
    borderBottomColor: '#FFD600',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  icon: { fontSize: 14 },
  text: {
    fontSize: Typography.fontSizeXS,
    color: '#795548',
    fontWeight: Typography.fontWeightMedium,
    flex: 1,
  },
});
