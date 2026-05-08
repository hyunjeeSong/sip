import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
} from 'react-native';
import { Drink } from '../../types';
import { COLORS } from '../../constants/colors';

interface DayCellProps {
  day: number;
  drinks: Drink[];
  isSelected: boolean;
  isToday: boolean;
  isCurrentMonth: boolean;
  onPress: () => void;
  cellWidth: number;
}

const THUMB_SIZE = 26;
const MAX_VISIBLE = 2;

export default function DayCell({
  day,
  drinks,
  isSelected,
  isToday,
  isCurrentMonth,
  onPress,
  cellWidth,
}: DayCellProps) {
  const hasDrinks = drinks.length > 0;
  const visible = drinks.slice(0, MAX_VISIBLE);
  const extra = drinks.length - MAX_VISIBLE;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.cell,
        { width: cellWidth },
        isSelected && styles.cellSelected,
      ]}
    >
      <View style={[styles.dayNumWrap, isToday && styles.todayCircle]}>
        <Text
          style={[
            styles.dayNum,
            !isCurrentMonth && styles.dayNumFaded,
            isToday && styles.dayNumToday,
          ]}
        >
          {day}
        </Text>
      </View>

      {hasDrinks ? (
        <View style={styles.stickers}>
          {visible.map((drink, i) => (
            <View
              key={drink.id}
              style={[
                styles.thumbWrap,
                i > 0 && { marginLeft: -8 },
                { zIndex: MAX_VISIBLE - i },
              ]}
            >
              <Image
                source={{ uri: drink.stickerImageUri }}
                style={styles.thumb}
                resizeMode="cover"
              />
            </View>
          ))}
          {extra > 0 && (
            <View style={[styles.extraBadge, { marginLeft: -6 }]}>
              <Text style={styles.extraText}>+{extra}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.stickersPlaceholder} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    height: 72,
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 6,
    borderRadius: 10,
  },
  cellSelected: {
    backgroundColor: COLORS.secondary,
  },
  dayNumWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCircle: {
    backgroundColor: COLORS.primary,
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text,
  },
  dayNumFaded: {
    color: COLORS.border,
  },
  dayNumToday: {
    color: COLORS.white,
    fontWeight: '700',
  },
  stickers: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    height: THUMB_SIZE,
  },
  stickersPlaceholder: {
    height: THUMB_SIZE,
    marginTop: 4,
  },
  thumbWrap: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
      },
      android: { elevation: 2 },
    }),
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
  },
  extraBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  extraText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.accent,
  },
});
