import type { TutorSession, Category } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  searchText: string,
  selectedCategory: Category | 'All',
): TutorSession[] {
  const query = searchText.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesSearch =
      session.subject.toLowerCase().includes(query) ||
      session.tutor.toLowerCase().includes(query) ||
      session.category.toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === 'All' ||
      session.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });
}