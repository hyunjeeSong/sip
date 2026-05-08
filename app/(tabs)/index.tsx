import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import dayjs from 'dayjs';
import { useDrinks } from '../../src/hooks/useDrinks';
import CalendarView from '../../src/components/calendar/CalendarView';
import DrinkCard from '../../src/components/DrinkCard';
import FAB from '../../src/components/common/FAB';
import EmptyState from '../../src/components/common/EmptyState';
import { COLORS } from '../../src/constants/colors';

export default function HomeScreen() {
  const router = useRouter();
  const { drinks } = useDrinks();
  const [selectedDate, setSelectedDate] = useState<string>(
    dayjs().format('YYYY-MM-DD'),
  );

  const selectedDrinks = useMemo(
    () => drinks.filter((d) => d.date === selectedDate),
    [drinks, selectedDate],
  );

  const handleDayPress = (date: string) => {
    setSelectedDate(date);
  };

  const DAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
  const formattedDate = `${dayjs(selectedDate).format('M월 D일')} (${DAYS_KO[dayjs(selectedDate).day()]})`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.appName}>Sip</Text>
        <Text style={styles.appEmoji}>☕</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <CalendarView
          drinks={drinks}
          selectedDate={selectedDate}
          onDayPress={handleDayPress}
        />

        {/* Day drinks section */}
        <View style={styles.daySection}>
          <View style={styles.daySectionHeader}>
            <Text style={styles.daySectionTitle}>{formattedDate}</Text>
            <Text style={styles.daySectionCount}>
              {selectedDrinks.length > 0
                ? `${selectedDrinks.length}잔`
                : '기록 없음'}
            </Text>
          </View>

          {selectedDrinks.length === 0 ? (
            <View style={styles.emptyDay}>
              <EmptyState
                icon="cafe-outline"
                title="이날의 음료가 없어요"
                subtitle="아래 + 버튼을 눌러 음료를 추가해 보세요"
              />
            </View>
          ) : (
            <View style={styles.drinkList}>
              {selectedDrinks.map((drink) => (
                <DrinkCard
                  key={drink.id}
                  drink={drink}
                  onPress={() => router.push(`/drink/${drink.id}`)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <FAB onPress={() => router.push('/drink/add')} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: -0.5,
  },
  appEmoji: {
    fontSize: 22,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  daySection: {
    marginTop: 8,
  },
  daySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  daySectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  daySectionCount: {
    fontSize: 13,
    color: COLORS.subtext,
    fontWeight: '500',
  },
  emptyDay: {
    paddingVertical: 8,
  },
  drinkList: {
    gap: 0,
  },
});
