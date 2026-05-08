import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { Drink } from '../types';
import {
  getAllDrinks,
  saveDrink,
  deleteDrink as deleteDrinkStorage,
  updateDrink as updateDrinkStorage,
} from '../services/storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface DrinksContextType {
  drinks: Drink[];
  loading: boolean;
  addDrink: (data: Omit<Drink, 'id' | 'createdAt'>) => Promise<Drink>;
  deleteDrink: (id: string) => Promise<void>;
  updateDrink: (drink: Drink) => Promise<void>;
  getDrinksByDate: (date: string) => Drink[];
  getUniquePlaces: () => string[];
  getDrinksByPlace: (place: string) => Drink[];
  refresh: () => Promise<void>;
}

const DrinksContext = createContext<DrinksContextType | null>(null);

export function DrinksProvider({ children }: { children: ReactNode }) {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getAllDrinks();
    setDrinks(data);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addDrink = useCallback(
    async (data: Omit<Drink, 'id' | 'createdAt'>): Promise<Drink> => {
      const newDrink: Drink = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      await saveDrink(newDrink);
      setDrinks((prev) => [...prev, newDrink]);
      return newDrink;
    },
    [],
  );

  const deleteDrink = useCallback(async (id: string) => {
    await deleteDrinkStorage(id);
    setDrinks((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const updateDrink = useCallback(async (drink: Drink) => {
    await updateDrinkStorage(drink);
    setDrinks((prev) => prev.map((d) => (d.id === drink.id ? drink : d)));
  }, []);

  const getDrinksByDate = useCallback(
    (date: string) => drinks.filter((d) => d.date === date),
    [drinks],
  );

  const getUniquePlaces = useCallback(() => {
    const places = drinks
      .map((d) => d.place)
      .filter((p): p is string => Boolean(p));
    return [...new Set(places)];
  }, [drinks]);

  const getDrinksByPlace = useCallback(
    (place: string) =>
      drinks.filter(
        (d) => d.place?.toLowerCase() === place.toLowerCase(),
      ),
    [drinks],
  );

  return (
    <DrinksContext.Provider
      value={{
        drinks,
        loading,
        addDrink,
        deleteDrink,
        updateDrink,
        getDrinksByDate,
        getUniquePlaces,
        getDrinksByPlace,
        refresh,
      }}
    >
      {children}
    </DrinksContext.Provider>
  );
}

export function useDrinks(): DrinksContextType {
  const ctx = useContext(DrinksContext);
  if (!ctx) throw new Error('useDrinks must be used within DrinksProvider');
  return ctx;
}
