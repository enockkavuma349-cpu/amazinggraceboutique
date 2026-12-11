export type Category = "Clothes" | "Watches" | "Perfumes" | "Jewelry";

export interface Product {
  id: string;
  slot: number;
  name: string;
  category: Category;
  subcategory: string;
  price: number;
  stock: number;
  image: string | null;
  description: string;
}

export const CATEGORIES: Category[] = ["Clothes", "Watches", "Perfumes", "Jewelry"];

export const formatUGX = (amount: number) =>
  new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", maximumFractionDigits: 0 }).format(amount);
