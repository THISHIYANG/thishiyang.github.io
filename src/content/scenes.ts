export const scenes = [
  { id: 'about', path: '/about', letter: 'T', title: 'ABOUT', zh: '关于', number: '01', kind: 'type' },
  { id: 'work', path: '/journey', letter: 'H', title: 'JOURNEY', zh: '旅程', number: '02', kind: 'place' },
] as const;
export type Scene = typeof scenes[number];
export function sceneAt(path: string) {
  return scenes.find(scene => scene.path === path.replace(/\/$/, ''));
}
