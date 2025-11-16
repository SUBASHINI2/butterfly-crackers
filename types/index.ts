// src/types.ts

// Single product (matches CrackerProduct from your data)
export interface Product {
  id: string;               // unique id (e.g. `${categoryId}-${sNo}`)
  sNo: number;
  name: string;
  mrpPrice: number;
  discount: number;
  afterDiscountPrice: number;
  itemsPerBox: number;
  imageSource: string[];    // original field name from data
  images?: string[];        // normalized alias (optional)
  videoSource: string[];
  categoryId: number;
  inStock: boolean;
  featuredItem?: boolean;
  // any other product-specific fields
}

// Cart item stored in the cart
export interface CartItem {
  product: {
    id: string;
    name: string;
    price: number;        // the unit price we use in cart (after discount)
    mrpPrice?: number;
    images?: string[];
    itemsPerBox?: number;
    categoryId?: number;
    inStock?: boolean;
    sNo?: number;
    // keep flexible for future fields
    [key: string]: any;
  };
  quantity: number;
}

// Cart shape returned from context
export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Data input types (your products list file)
export interface CrackerProduct {
  sNo: number;
  name: string;
  mrpPrice: number;
  discount: number;
  afterDiscountPrice: number;
  itemsPerBox: number;
  imageSource: string[];
  videoSource: string[];
  categoryId: number;
  inStock: boolean;
  featuredItem?: boolean;
}

export interface CategoryList {
  name: string;
  categoryId: number;
  items: CrackerProduct[];
}

export type ProductsList = CategoryList[];

// Helper: shape of productsList default export (if you import it directly)
export default ProductsList;
