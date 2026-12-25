
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Category } from '@/types/tutoring';

type SelectedCategory = Category | 'All';

interface FilterState {
  searchText: string;
  selectedCategory: SelectedCategory;
  setSearchText: (text: string) => void;
  setSelectedCategory: (category: SelectedCategory) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchText: '',
      selectedCategory: 'All',

      setSearchText: (text) => set({ searchText: text }),

      setSelectedCategory: (category) =>
        set({ selectedCategory: category }),

      resetFilters: () =>
        set({
          searchText: '',
          selectedCategory: 'All',
        }),
    }),
    {
      name: 'tutorhub-filter-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
