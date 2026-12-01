import type { Product, ProductSource } from './product.js';

export class ProductService {
  constructor(private readonly source: ProductSource) {}

  async getFeatured(): Promise<Product[]> {
    const products = await this.source.getAll();

    // Assumption for the proof of concept: highest rated products are featured.
    return [...products]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5);
  }

  async getAll(options: {
    category?: string;
    search?: string;
  } = {}): Promise<Product[]> {
    const products = await this.source.getAll();
    const search = options.search?.trim().toLocaleLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        !options.category ||
        product.category.toLocaleLowerCase() ===
          options.category.toLocaleLowerCase();

      const searchableText =
        `${product.title} ${product.description} ${product.category}`
          .toLocaleLowerCase();

      const matchesSearch = !search || searchableText.includes(search);

      return matchesCategory && matchesSearch;
    });
  }

  async getById(id: number): Promise<Product | null> {
    return this.source.getById(id);
  }

  async getCategories(): Promise<string[]> {
    return this.source.getCategories();
  }
}