import AsyncStorage from '@react-native-async-storage/async-storage';
import { Drink } from '../types';

const DRINKS_KEY = '@sip_drinks';

export async function getAllDrinks(): Promise<Drink[]> {
  try {
    const data = await AsyncStorage.getItem(DRINKS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveDrink(drink: Drink): Promise<void> {
  const drinks = await getAllDrinks();
  drinks.push(drink);
  await AsyncStorage.setItem(DRINKS_KEY, JSON.stringify(drinks));
}

export async function updateDrink(updated: Drink): Promise<void> {
  const drinks = await getAllDrinks();
  const index = drinks.findIndex((d) => d.id === updated.id);
  if (index !== -1) {
    drinks[index] = updated;
    await AsyncStorage.setItem(DRINKS_KEY, JSON.stringify(drinks));
  }
}

export async function deleteDrink(id: string): Promise<void> {
  const drinks = await getAllDrinks();
  const filtered = drinks.filter((d) => d.id !== id);
  await AsyncStorage.setItem(DRINKS_KEY, JSON.stringify(filtered));
}
