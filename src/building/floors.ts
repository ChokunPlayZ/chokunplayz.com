/** Every floor of the building, from the roof down. */
export const FLOORS = [
  { id: 'roof', no: 'R', ja: '屋上', name: 'Roof' },
  { id: 'about', no: '6F', ja: '工房', name: 'About me' },
  { id: 'schools', no: '5F', ja: '教室', name: 'Schools' },
  { id: 'projects', no: '4F', ja: '部品', name: 'Projects' },
  { id: 'photos', no: '3F', ja: '写真館', name: 'Photos' },
  { id: 'blog', no: '2F', ja: '本', name: 'Blog' },
  { id: 'contact', no: '1F', ja: '郵便', name: 'Contact' },
  { id: 'ssh', no: 'B1', ja: '合鍵', name: 'SSH key' },
] as const

export type Floor = (typeof FLOORS)[number]
export type FloorId = Floor['id']

export const floorById = (id: string): Floor =>
  FLOORS.find((f) => f.id === id) ?? FLOORS[0]
