import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  ScrollView,
  SafeAreaView as RNSafeAreaView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDrinks } from '../../src/hooks/useDrinks';
import StickerImage from '../../src/components/StickerImage';
import DrinkCard from '../../src/components/DrinkCard';
import EmptyState from '../../src/components/common/EmptyState';
import { COLORS } from '../../src/constants/colors';
import { PlaceGroup } from '../../src/types';

export default function PlacesScreen() {
  const router = useRouter();
  const { drinks, getUniquePlaces, getDrinksByPlace } = useDrinks();
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  const placeGroups = useMemo((): PlaceGroup[] => {
    return getUniquePlaces().map((place) => {
      const pd = getDrinksByPlace(place);
      return {
        place,
        drinks: pd,
        latestStickerUri: pd[pd.length - 1]?.stickerImageUri ?? '',
      };
    });
  }, [drinks]);

  const modalDrinks = useMemo(
    () => (selectedPlace ? getDrinksByPlace(selectedPlace) : []),
    [selectedPlace, drinks],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>장소별 모아보기</Text>
        <Text style={styles.subtitle}>{placeGroups.length}곳</Text>
      </View>

      {placeGroups.length === 0 ? (
        <EmptyState
          icon="location-outline"
          title="아직 장소 기록이 없어요"
          subtitle="음료를 추가할 때 카페 이름을 입력해 보세요"
        />
      ) : (
        <FlatList
          data={placeGroups}
          keyExtractor={(item) => item.place}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PlaceRow
              group={item}
              onPress={() => setSelectedPlace(item.place)}
            />
          )}
        />
      )}

      {/* Place detail modal */}
      <Modal
        visible={selectedPlace !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedPlace(null)}
      >
        <RNSafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={() => setSelectedPlace(null)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={22} color={COLORS.text} />
            </Pressable>
            <View style={styles.modalTitleWrap}>
              <Ionicons name="location" size={16} color={COLORS.primary} />
              <Text style={styles.modalTitle}>{selectedPlace}</Text>
            </View>
            <Text style={styles.modalCount}>{modalDrinks.length}잔</Text>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {modalDrinks.map((drink) => (
              <DrinkCard
                key={drink.id}
                drink={drink}
                onPress={() => {
                  setSelectedPlace(null);
                  setTimeout(() => router.push(`/drink/${drink.id}`), 300);
                }}
              />
            ))}
          </ScrollView>
        </RNSafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function PlaceRow({
  group,
  onPress,
}: {
  group: PlaceGroup;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.placeRow}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {group.latestStickerUri ? (
        <StickerImage uri={group.latestStickerUri} size={56} borderWidth={5} />
      ) : (
        <View style={styles.placeholderSticker}>
          <Ionicons name="cafe-outline" size={24} color={COLORS.border} />
        </View>
      )}
      <View style={styles.placeInfo}>
        <Text style={styles.placeName}>{group.place}</Text>
        <Text style={styles.placeCount}>음료 {group.drinks.length}잔</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.border} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.subtext,
    fontWeight: '500',
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 40,
    gap: 8,
  },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    gap: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  placeholderSticker: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeInfo: {
    flex: 1,
    gap: 3,
  },
  placeName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  placeCount: {
    fontSize: 12,
    color: COLORS.subtext,
  },
  modal: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalCount: {
    fontSize: 13,
    color: COLORS.subtext,
    fontWeight: '500',
  },
  modalContent: {
    paddingTop: 12,
    paddingBottom: 40,
  },
});
