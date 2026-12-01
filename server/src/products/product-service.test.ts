import { describe, expect, it, vi } from 'vitest';
import { ProductService } from './product-service.js';
import type { Product, ProductSource } from './product.js';

const products: Product[] = [
  {
    id: 1,
    title: 'Everyday Backpack',
    description: 'A bag for work and travel',
    price: 45,
    category: 'accessories',
    imageUrl: 'https://example.test/backpack.png',
    rating: 4.2
  },
  {
    id: 2,
    title: 'Desk Lamp',
    description: 'LED lamp for a home office',
    price: 30,
    category: 'office',
    imageUrl: 'https://example.test/lamp.png',
    rating: 4.8
  },
  {
    id: 3,
    title: 'Notebook',
    description: 'Lined paper notebook',
    price: 8,
    category: 'office',
    imageUrl: 'https://example.test/notebook.png',
    rating: 3.5
  }
];

function makeSource(): ProductSource {
  return {
    getAll: vi.fn(async () => products),
    getById: vi.fn(async (id: number) => products.find((product) => product.id === id) ?? null),
    getCategories: vi.fn(async () => ['accessories', 'office'])
  };
}

describe('ProductService', () => {
  it('returns up to five products in highest-rated order', async () => {
    const service = new ProductService(makeSource());

    const featured = await service.getFeatured();

    expect(featured.map((product) => product.id)).toEqual([2, 1, 3]);
  });

  it('filters products by category without case sensitivity', async () => {
    const service = new ProductService(makeSource());

    const result = await service.getAll({ category: 'OFFICE' });

    expect(result.map((product) => product.id)).toEqual([2, 3]);
  });

  it('searches title, description, and category without case sensitivity', async () => {
    const service = new ProductService(makeSource());

    const result = await service.getAll({ search: 'HOME office' });

    expect(result.map((product) => product.id)).toEqual([2]);
  });

  it('combines category and search filters', async () => {
    const service = new ProductService(makeSource());

    const result = await service.getAll({
      category: 'office',
      search: 'paper'
    });

    expect(result.map((product) => product.id)).toEqual([3]);
  });

  it('returns null when the source cannot find a product', async () => {
    const service = new ProductService(makeSource());

    await expect(service.getById(999)).resolves.toBeNull();
  });
});