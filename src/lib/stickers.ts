/* Stickers kids can buy with stars. The price is in stars. Ids are saved with the player, so never reuse one. */
export interface Sticker { id: string; emoji: string; name: string; price: number; }

export const STICKERS: Sticker[] = [
  { id: 'pip', emoji: '🐭', name: 'Pip the mouse', price: 5 },
  { id: 'chick', emoji: '🐥', name: 'Little Chick', price: 5 },
  { id: 'bee', emoji: '🐝', name: 'Busy Bee', price: 5 },
  { id: 'frog', emoji: '🐸', name: 'Happy Frog', price: 5 },
  { id: 'rainbow', emoji: '🌈', name: 'Rainbow', price: 5 },
  { id: 'fox', emoji: '🦊', name: 'Clever Fox', price: 10 },
  { id: 'panda', emoji: '🐼', name: 'Panda', price: 10 },
  { id: 'unicorn', emoji: '🦄', name: 'Unicorn', price: 10 },
  { id: 'rocket', emoji: '🚀', name: 'Rocket', price: 10 },
  { id: 'balloon', emoji: '🎈', name: 'Red Balloon', price: 10 },
  { id: 'icecream', emoji: '🍦', name: 'Ice Cream', price: 10 },
  { id: 'dolphin', emoji: '🐬', name: 'Dolphin', price: 15 },
  { id: 'butterfly', emoji: '🦋', name: 'Butterfly', price: 15 },
  { id: 'guitar', emoji: '🎸', name: 'Guitar', price: 15 },
  { id: 'castle', emoji: '🏰', name: 'Castle', price: 15 },
  { id: 'shinystar', emoji: '🌟', name: 'Shiny Star', price: 15 },
  { id: 'dragon', emoji: '🐉', name: 'Friendly Dragon', price: 20 },
  { id: 'lion', emoji: '🦁', name: 'Lion', price: 20 },
  { id: 'violin', emoji: '🎻', name: 'Violin', price: 20 },
  { id: 'planet', emoji: '🪐', name: 'Ringed Planet', price: 20 },
  { id: 'crown', emoji: '👑', name: 'Golden Crown', price: 30 },
  { id: 'trophy', emoji: '🏆', name: 'Trophy', price: 30 },
  { id: 'goldpiano', emoji: '🎹', name: 'Golden Piano', price: 30 },
  { id: 'dino', emoji: '🦖', name: 'Dino', price: 30 },
];

export const stickerById = (id: string): Sticker | undefined => STICKERS.find((s) => s.id === id);
