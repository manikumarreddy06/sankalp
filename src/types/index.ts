export type GodImage = {
  id: string;
  url: string;
  godName: string;
  thumbUrl?: string;
};

export type TeluguQuote = {
  id: string;
  text: string;
  godName: string;
};

export type Festival = {
  mmdd: string;
  godName: string;
  label: string;
};

export type AppContent = {
  version: number;
  images: GodImage[];
  quotes: TeluguQuote[];
  festivals: Festival[];
};

export type CardState = {
  image: GodImage;
  quote: TeluguQuote;
};
