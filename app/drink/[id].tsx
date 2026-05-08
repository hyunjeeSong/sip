import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useDrinks } from '../../src/hooks/useDrinks';
import StickerImage from '../../src/components/StickerImage';
import DrinkCard from '../../src/components/DrinkCard';
import { COLORS } from '../../src/constants/colors';

function StarDisplay({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={20}
          color={i <= rating ? COLORS.star : COLORS.border}
        />
      ))}
    </View>
  );
}

export default function DrinkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { drinks, deleteDrink, getDrinksByPlace } = useDrinks();

  const drink = useMemo(() => drinks.find((d) => d.id === id), [drinks, id]);
  const siblingDrinks = useMemo(() => {
    if (!drink?.place) return [];
    return getDrinksByPlace(drink.place).filter((d) => d.id !== id);
  }, [drink, drinks]);

  if (!drink) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>음료를 찾을 수 없어요</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    Alert.alert('삭제', `"${drink.name}"을 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await deleteDrink(drink.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {drink.name}
        </Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Sticker hero */}
        <View style={styles.stickerHero}>
          <StickerImage uri={drink.stickerImageUri} size={180} borderWidth={14} />
        </View>

        {/* Info card */}
        <View style={styles.infoCard}>
          <Text style={styles.drinkName}>{drink.name}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={15} color={COLORS.subtext} />
            <Text style={styles.metaText}>
              {dayjs(`${drink.date} ${drink.time}`).format('YYYY년 M월 D일  HH:mm')}
            </Text>
          </View>

          {drink.place && (
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={15} color={COLORS.subtext} />
              <Text style={styles.metaText}>{drink.place}</Text>
            </View>
          )}

          {drink.price !== undefined && (
            <View style={styles.metaRow}>
              <Ionicons name="pricetag-outline" size={15} color={COLORS.subtext} />
              <Text style={styles.metaText}>₩{drink.price.toLocaleString()}</Text>
            </View>
          )}

          {drink.rating && (
            <View style={styles.metaRow}>
              <Ionicons name="star-outline" size={15} color={COLORS.subtext} />
              <StarDisplay rating={drink.rating} />
            </View>
          )}

          {drink.memo && (
            <View style={styles.memoBox}>
              <Text style={styles.memoLabel}>메모</Text>
              <Text style={styles.memoText}>{drink.memo}</Text>
            </View>
          )}
        </View>

        {/* Sibling drinks (same cafe) */}
        {siblingDrinks.length > 0 && (
          <View style={styles.siblingSection}>
            <Text style={styles.siblingSectionTitle}>
              {drink.place}의 다른 음료
            </Text>
            <View style={styles.siblingList}>
              {siblingDrinks.map((d) => (
                <DrinkCard
                  key={d.id}
                  drink={d}
                  compact
                  onPress={() => router.replace(`/drink/${d.id}`)}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingBottom: 48,
  },
  stickerHero: {
    alignItems: 'center',
    paddingTop: 36,
    paddingBottom: 28,
    backgroundColor: COLORS.background,
  },
  infoCard: {
    marginHorizontal: 16,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  drinkName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaText: {
    fontSize: 14,
    color: COLORS.subtext,
    flex: 1,
  },
  stars: {
    flexDirection: 'row',
    gap: 3,
  },
  memoBox: {
    marginTop: 6,
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    padding: 14,
    gap: 5,
  },
  memoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.subtext,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  memoText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 21,
  },
  siblingSection: {
    marginTop: 24,
    paddingHorizontal: 16,
    gap: 10,
  },
  siblingSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 4,
  },
  siblingList: {
    gap: 0,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundText: {
    fontSize: 16,
    color: COLORS.subtext,
  },
  backLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
