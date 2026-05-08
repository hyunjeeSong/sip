import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Modal,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useDrinks } from '../../src/hooks/useDrinks';
import { useImagePicker } from '../../src/hooks/useImagePicker';
import { processImage } from '../../src/services/removeBg';
import StarRating from '../../src/components/form/StarRating';
import StickerImage from '../../src/components/StickerImage';
import { COLORS } from '../../src/constants/colors';

type Step = 'source' | 'processing' | 'form';

interface FormData {
  name: string;
  price: string;
  place: string;
  rating: number;
  memo: string;
  date: Date;
}

export default function AddDrinkScreen() {
  const router = useRouter();
  const { addDrink } = useDrinks();
  const { pickFromGallery, pickFromCamera } = useImagePicker();

  const [step, setStep] = useState<Step>('source');
  const [originalUri, setOriginalUri] = useState<string>('');
  const [stickerUri, setStickerUri] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState<'date' | 'time'>('date');

  const [form, setForm] = useState<FormData>({
    name: '',
    price: '',
    place: '',
    rating: 0,
    memo: '',
    date: new Date(),
  });

  const updateForm = (key: keyof FormData, value: FormData[keyof FormData]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageSelected = useCallback(async (uri: string) => {
    setOriginalUri(uri);
    setStep('processing');
    try {
      const processed = await processImage(uri);
      setStickerUri(processed);
      setStep('form');
    } catch {
      Alert.alert('오류', '이미지 처리 중 문제가 발생했어요.');
      setStep('source');
    }
  }, []);

  const handleGallery = async () => {
    const uri = await pickFromGallery();
    if (uri) handleImageSelected(uri);
  };

  const handleCamera = async () => {
    const uri = await pickFromCamera();
    if (uri) handleImageSelected(uri);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('필수 입력', '음료 이름을 입력해 주세요.');
      return;
    }

    setSaving(true);
    try {
      await addDrink({
        name: form.name.trim(),
        price: form.price ? Number(form.price) : undefined,
        date: dayjs(form.date).format('YYYY-MM-DD'),
        time: dayjs(form.date).format('HH:mm'),
        place: form.place.trim() || undefined,
        rating: form.rating > 0 ? form.rating : undefined,
        memo: form.memo.trim() || undefined,
        originalImageUri: originalUri,
        stickerImageUri: stickerUri,
      });
      router.back();
    } catch {
      Alert.alert('오류', '저장 중 문제가 발생했어요.');
    } finally {
      setSaving(false);
    }
  };

  const handleDateChange = (_: unknown, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) updateForm('date', selected);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeBtn}
        >
          <Ionicons name="close" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 'source' ? '사진 선택' : step === 'processing' ? '처리 중…' : '음료 추가'}
        </Text>
        {step === 'form' ? (
          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            style={styles.saveBtn}
          >
            {saving ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={styles.saveBtnText}>저장</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.saveBtn} />
        )}
      </View>

      {/* Step: source */}
      {step === 'source' && (
        <View style={styles.sourceContainer}>
          <Text style={styles.sourceHint}>
            음료 사진을 선택하면{'\n'}AI가 누끼를 따서 스티커로 만들어드려요 ✨
          </Text>
          <View style={styles.sourceButtons}>
            <SourceButton
              icon="camera"
              label="카메라"
              onPress={handleCamera}
            />
            <SourceButton
              icon="images"
              label="갤러리"
              onPress={handleGallery}
            />
          </View>
        </View>
      )}

      {/* Step: processing */}
      {step === 'processing' && (
        <View style={styles.processingContainer}>
          {originalUri ? (
            <Image source={{ uri: originalUri }} style={styles.processingPreview} />
          ) : null}
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.processingText}>배경 제거 중…</Text>
            <Text style={styles.processingSubText}>잠시만 기다려 주세요</Text>
          </View>
        </View>
      )}

      {/* Step: form */}
      {step === 'form' && (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Sticker preview */}
            <View style={styles.stickerPreviewRow}>
              <StickerImage uri={stickerUri} size={110} borderWidth={10} />
              <TouchableOpacity
                style={styles.rePickBtn}
                onPress={() => setStep('source')}
              >
                <Ionicons name="refresh" size={14} color={COLORS.primary} />
                <Text style={styles.rePickText}>사진 다시 선택</Text>
              </TouchableOpacity>
            </View>

            {/* Form fields */}
            <View style={styles.fields}>
              <Field label="음료 이름 *">
                <TextInput
                  style={styles.input}
                  placeholder="예: 아이스 아메리카노"
                  placeholderTextColor={COLORS.border}
                  value={form.name}
                  onChangeText={(t) => updateForm('name', t)}
                />
              </Field>

              <Field label="가격">
                <TextInput
                  style={styles.input}
                  placeholder="예: 4500"
                  placeholderTextColor={COLORS.border}
                  value={form.price}
                  onChangeText={(t) => updateForm('price', t.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                />
              </Field>

              <Field label="날짜 / 시간">
                <View style={styles.dateRow}>
                  <TouchableOpacity
                    style={[styles.input, styles.dateBtn]}
                    onPress={() => {
                      setDatePickerMode('date');
                      setShowDatePicker(true);
                    }}
                  >
                    <Ionicons name="calendar-outline" size={15} color={COLORS.subtext} />
                    <Text style={styles.dateText}>
                      {dayjs(form.date).format('YYYY. MM. DD')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.input, styles.dateBtn, styles.timeBtn]}
                    onPress={() => {
                      setDatePickerMode('time');
                      setShowDatePicker(true);
                    }}
                  >
                    <Ionicons name="time-outline" size={15} color={COLORS.subtext} />
                    <Text style={styles.dateText}>
                      {dayjs(form.date).format('HH:mm')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Field>

              <Field label="카페 / 장소">
                <TextInput
                  style={styles.input}
                  placeholder="예: 블루보틀 삼청점"
                  placeholderTextColor={COLORS.border}
                  value={form.place}
                  onChangeText={(t) => updateForm('place', t)}
                />
              </Field>

              <Field label="별점">
                <StarRating
                  value={form.rating}
                  onChange={(r) => updateForm('rating', r)}
                  size={30}
                />
              </Field>

              <Field label="메모">
                <TextInput
                  style={[styles.input, styles.memoInput]}
                  placeholder="예: 산미가 있는 편, 달달함…"
                  placeholderTextColor={COLORS.border}
                  value={form.memo}
                  onChangeText={(t) => updateForm('memo', t)}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </Field>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* DateTimePicker — iOS modal */}
      {showDatePicker && Platform.OS === 'ios' && (
        <Modal transparent animationType="slide" visible>
          <Pressable
            style={styles.pickerOverlay}
            onPress={() => setShowDatePicker(false)}
          >
            <View style={styles.pickerSheet}>
              <View style={styles.pickerHandle} />
              <DateTimePicker
                value={form.date}
                mode={datePickerMode}
                display="spinner"
                onChange={handleDateChange}
                locale="ko-KR"
                style={styles.picker}
              />
              <TouchableOpacity
                style={styles.pickerDone}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.pickerDoneText}>완료</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}

      {/* DateTimePicker — Android */}
      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={form.date}
          mode={datePickerMode}
          display="default"
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
}

function SourceButton({
  icon,
  label,
  onPress,
}: {
  icon: 'camera' | 'images';
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.sourceBtn} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.sourceBtnIcon}>
        <Ionicons name={`${icon}-outline` as any} size={36} color={COLORS.primary} />
      </View>
      <Text style={styles.sourceBtnLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  saveBtn: {
    minWidth: 60,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  saveBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },

  // Source step
  sourceContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 40,
  },
  sourceHint: {
    fontSize: 17,
    color: COLORS.subtext,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },
  sourceButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  sourceBtn: {
    width: 140,
    height: 140,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
    }),
  },
  sourceBtnIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceBtnLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  // Processing step
  processingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingPreview: {
    width: 200,
    height: 200,
    borderRadius: 20,
    opacity: 0.4,
    position: 'absolute',
  },
  processingOverlay: {
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(253,246,236,0.85)',
    paddingHorizontal: 32,
    paddingVertical: 28,
    borderRadius: 20,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  processingSubText: {
    fontSize: 14,
    color: COLORS.subtext,
  },

  // Form step
  formScroll: { flex: 1 },
  formContent: {
    paddingBottom: 48,
  },
  stickerPreviewRow: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 20,
    gap: 12,
  },
  rePickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: COLORS.secondary,
    borderRadius: 20,
  },
  rePickText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  fields: {
    paddingHorizontal: 20,
    gap: 16,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.subtext,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    fontSize: 15,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  memoInput: {
    minHeight: 80,
    paddingTop: 12,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeBtn: {
    flex: 1,
  },
  dateText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },

  // DateTimePicker sheet
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 34,
    alignItems: 'center',
  },
  pickerHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginTop: 10,
    marginBottom: 4,
  },
  picker: {
    width: '100%',
  },
  pickerDone: {
    marginTop: 4,
    paddingVertical: 12,
    paddingHorizontal: 40,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
  },
  pickerDoneText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
});
