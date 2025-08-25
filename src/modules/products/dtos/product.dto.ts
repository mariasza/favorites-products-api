export interface ProductDTO {
  productId: number;
  title: string;
  image: string;
  price: number;
  review: { rate: number; count: number } | null;
}
