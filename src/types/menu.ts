export interface MenuItemDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  categoryId: string;
  category?: {
    id: string;
    slug: string;
    name: string;
    sortOrder?: number;
  };
  spiceLevel: number;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isSignature: boolean;
  isAvailable: boolean;
  prepTimeMins: number;
  calories?: number | null;
  allergens?: string | null;
}

export interface MenuCategoryDTO {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  sortOrder: number;
}
