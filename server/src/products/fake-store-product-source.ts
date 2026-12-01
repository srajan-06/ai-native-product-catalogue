import type { Product, ProductSource } from './product.js';

const FAKE_STORE_API_URL =
  process.env.FAKE_STORE_API_URL ?? 'https://fakestoreapi.com';

interface FakeStoreProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating?: {
    rate: number;
    count: number;
  };
}

export class FakeStoreProductSource implements ProductSource {
  async getAll(): Promise<Product[]> {
    const response = await fetch(`${FAKE_STORE_API_URL}/products`);

    if (!response.ok) {
      throw new Error(`Product source returned ${response.status}`);
    }

    const payload = (await response.json()) as FakeStoreProduct[];
    return payload.map(toProduct);
  }

  async getById(id: number): Promise<Product | null> {
    const response = await fetch(`${FAKE_STORE_API_URL}/products/${id}`);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Product source returned ${response.status}`);
    }

    const payload = (await response.json()) as FakeStoreProduct;
    return toProduct(payload);
  }

  async getCategories(): Promise<string[]> {
    const response = await fetch(`${FAKE_STORE_API_URL}/products/categories`);

    if (!response.ok) {
      throw new Error(`Product source returned ${response.status}`);
    }

    return (await response.json()) as string[];
  }
}

function toProduct(source: FakeStoreProduct): Product {
  return {
    id: source.id,
    title: source.title,
    description: source.description,
    price: source.price,
    category: source.category,
    imageUrl: source.image,
    rating: source.rating?.rate ?? 0
  };
}