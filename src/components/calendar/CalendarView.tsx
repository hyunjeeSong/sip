import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import dayjs, { Dayjs } from 'dayjs';
import { Drink } from '../../types';
import DayCell from './DayCell';
import { COLORS } from '../../constants/colors';

const SCREEN_WIDTH = Dimensions.get('window').width;
const H_PADDING = 16;
const CELL_WIDTH = Math.floor((SCREEN_WIDTH - H_PADDING * 2) / 7);
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

interface CalendarViewProps {
  drinks: Drink[];
  selectedDate: string | null;
  onDayPress: (date: string) => void;
}

export default function CalendarView({
  drinks,
  selectedDate,
  onDayPress,
}: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(() => dayjs().startOf('month'));

  const drinksByDate = useMemo(() => {
    const map: Record<string, Drink[]> = {};
    drinks.forEach((d) => {
      if (!map[d.date]) map[d.date] = [];
      map[d.date].push(d);
    });
    return map;
  }, [drinks]);

  const weeks = useMemo(() => {
    const start = currentMonth.startOf('month');
    const end = currentMonth.endOf('month');
    const startDow = start.day(); // 0 = Sunday

    const days: (Dayjs | null)[] = [];
    for (let i = 0; i < startDow; i++) days.push(null);
    for (let d = 1; d <= end.date(); d++) days.push(currentMonth.date(d));
    while (days.length % 7 !== 0) days.push(null);

    const result: (Dayjs | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7));
    return result;
  }, [currentMonth]);

  const today = dayjs().format('YYYY-MM-DD');

  return (
    <View style={styles.container}>
      {/* Month header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => setCurrentMonth((m) => m.subtract(1, 'month'))}
          style={styles.navBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          {currentMonth.format('YYYY년 M월')}
        </Text>
        <TouchableOpacity
          onPress={() => setCurrentMonth((m) => m.add(1, 'month'))}
          style={styles.navBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day-of-week labels */}
      <View style={styles.dowRow}>
        {DAY_NAMES.map((name, i) => (
          <Text
            key={name}
            style={[
              styles.dowText,
              { width: CELL_WIDTH },
              i === 0 && styles.dowSun,
              i === 6 && styles.dowSat,
            ]}
          >
            {name}
          </Text>
        ))}
      </View>

      {/* Calendar grid */}
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.week}>
          {week.map((day, di) => {
            if (!day) {
              return <View key={di} style={{ width: CELL_WIDTH }} />;
            }
            const dateStr = day.format('YYYY-MM-DD');
            return (
              <DayCell
                key={dateStr}
                day={day.date()}
                drinks={drinksByDate[dateStr] ?? []}
                isSelected={selectedDate === dateStr}
                isToday={today === dateStr}
                isCurrentMonth
                onPress={() => onDayPress(dateStr)}
                cellWidth={CELL_WIDTH}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: H_PADDING,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrow: {
    fontSize: 28,
    color: COLORS.primary,
    lineHeight: 32,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  dowRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  dowText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.subtext,
    paddingVertical: 4,
  },
  dowSun: { color: '#D9856E' },
  dowSat: { color: '#7B9DD4' },
  week: {
    flexDirection: 'row',
  },
});
