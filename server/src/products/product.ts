export interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string;
    rating: number;
  }
  
  export interface ProductSource {
    getAll(): Promise<Product[]>;
    getById(id: number): Promise<Product | null>;
    getCategories(): Promise<string[]>;
  }