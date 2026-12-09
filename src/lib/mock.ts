/** Mock data for the Milestone 1 UI prototype only. No backend wiring yet. */

export type MockProduct = {
  id: string; slug: string; title: string; priceMinor: number; store: string;
  category: string; rating: number; ratingCount: number; stock: number;
};

export const categories = ["Electronics", "Fashion", "Home", "Beauty", "Sports", "Books"];

export const products: MockProduct[] = [
  { id: "1", slug: "wireless-headphones", title: "Wireless Over-Ear Headphones", priceMinor: 349900, store: "AudioHub", category: "Electronics", rating: 4.5, ratingCount: 212, stock: 34 },
  { id: "2", slug: "cotton-tshirt", title: "Classic Cotton T-Shirt", priceMinor: 59900, store: "UrbanThreads", category: "Fashion", rating: 4.2, ratingCount: 88, stock: 120 },
  { id: "3", slug: "ceramic-mug-set", title: "Ceramic Mug Set (4)", priceMinor: 129900, store: "HomeNest", category: "Home", rating: 4.8, ratingCount: 54, stock: 0 },
  { id: "4", slug: "running-shoes", title: "Lightweight Running Shoes", priceMinor: 449900, store: "StrideCo", category: "Sports", rating: 4.4, ratingCount: 176, stock: 22 },
  { id: "5", slug: "vitamin-c-serum", title: "Vitamin C Face Serum", priceMinor: 89900, store: "GlowLab", category: "Beauty", rating: 4.1, ratingCount: 143, stock: 61 },
  { id: "6", slug: "mechanical-keyboard", title: "Mechanical Keyboard", priceMinor: 629900, store: "AudioHub", category: "Electronics", rating: 4.7, ratingCount: 309, stock: 15 },
  { id: "7", slug: "novel-the-long-road", title: "The Long Road (Paperback)", priceMinor: 39900, store: "PageTurner", category: "Books", rating: 4.3, ratingCount: 67, stock: 200 },
  { id: "8", slug: "yoga-mat", title: "Non-Slip Yoga Mat", priceMinor: 149900, store: "StrideCo", category: "Sports", rating: 4.6, ratingCount: 95, stock: 48 },
];

export const sellerStats = { salesMinor: 4875000, orders: 128, products: 24, lowStock: 3, balanceMinor: 1920000 };

export const sellerOrders = [
  { id: "SO-1042", buyer: "A. Sharma", items: 2, totalMinor: 409800, status: "processing" },
  { id: "SO-1041", buyer: "M. Patel", items: 1, totalMinor: 349900, status: "shipped" },
  { id: "SO-1038", buyer: "R. Khan", items: 3, totalMinor: 189700, status: "delivered" },
];

export const adminStats = { gmvMinor: 128400000, orders: 3421, sellers: 86, pendingSellers: 5, payoutsMinor: 2410000 };

export const pendingSellers = [
  { id: "a1", store: "FreshFarm", applied: "2 days ago" },
  { id: "a2", store: "TechBazaar", applied: "3 days ago" },
  { id: "a3", store: "CraftCorner", applied: "5 days ago" },
];
