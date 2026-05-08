import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Drink } from '../types';
import StickerImage from './StickerImage';
import { COLORS } from '../constants/colors';

interface DrinkCardProps {
  drink: Drink;
  onPress: () => void;
  compact?: boolean;
}

function StarRow({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <View style={starStyles.row}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={11}
          color={i <= rating ? COLORS.star : COLORS.border}
        />
      ))}
    </View>
  );
}

const starStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 1, marginTop: 3 },
});

export default function DrinkCard({ drink, onPress, compact = false }: DrinkCardProps) {
  const stickerSize = compact ? 64 : 80;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.card, compact && styles.cardCompact]}
    >
      <StickerImage uri={drink.stickerImageUri} size={stickerSize} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {drink.name}
        </Text>
        {drink.place && (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={12} color={COLORS.subtext} />
            <Text style={styles.sub} numberOfLines={1}>
              {drink.place}
            </Text>
          </View>
        )}
        {drink.price !== undefined && (
          <Text style={styles.price}>
            ₩{drink.price.toLocaleString()}
          </Text>
        )}
        <StarRow rating={drink.rating} />
        {!compact && drink.memo && (
          <Text style={styles.memo} numberOfLines={2}>
            {drink.memo}
          </Text>
        )}
      </View>
      <Text style={styles.time}>{drink.time}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    gap: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  cardCompact: {
    padding: 10,
    marginHorizontal: 0,
    marginVertical: 4,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sub: {
    fontSize: 12,
    color: COLORS.subtext,
  },
  price: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  memo: {
    fontSize: 12,
    color: COLORS.subtext,
    marginTop: 4,
    lineHeight: 17,
  },
  time: {
    fontSize: 11,
    color: COLORS.border,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
});
