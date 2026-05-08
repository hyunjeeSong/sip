export interface Drink {
  id: string;
  name: string;
  price?: number;
  date: string;       // YYYY-MM-DD
  time: string;       // HH:mm
  place?: string;
  rating?: number;    // 1-5
  memo?: string;
  originalImageUri: string;
  stickerImageUri: string;  // background-removed PNG or original
  createdAt: string;
}

export interface PlaceGroup {
  place: string;
  drinks: Drink[];
  latestStickerUri: string;
}
