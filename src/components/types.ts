export type Product = {
  id?: string;
  name: string;
  slug: string;
  price: number;            // dollars
  description: string;
  category?: string;
  sizes: string[];
  inventory?: Record<string, number>;
  active: boolean;
  imageUrl?: string;

  // NEW:
  frontImageUrl?: string;
  backImageUrl?: string;
  gallery?: string[];       // extra images for detail page

  createdAt?: any;
  updatedAt?: any;
};
