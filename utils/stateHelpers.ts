// utils/stateHelpers.ts

// 배열 상태에서 특정 id를 가진 아이템의 특정 필드 값을 수정합니다.
export function updateItemField<T extends { id: string | number }, K extends keyof T>(list: T[], id: string | number, field: K, value: T[K]): T[] {
  return list.map((item) => (item.id === id ? { ...item, [field]: value } : item));
}

// 배열 상태에서 특정 id를 가진 아이템 자체를 새로운 객체나 콜백 결과로 교체합니다.
export function updateItem<T extends { id: string | number }>(list: T[], id: string | number, updater: (item: T) => T): T[] {
  return list.map((item) => (item.id === id ? updater(item) : item));
}
