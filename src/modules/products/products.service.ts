import { Injectable, NotFoundException, ServiceUnavailableException, Logger } from '@nestjs/common';
import { RedisService } from '../../infra/redis/redis.service';
import { ProductDTO } from './dtos/product.dto';
import { FakeStoreClient } from './fakestore.client';
import productsSample from './assets/products.sample.json';

const ITEM_TTL_SECONDS = 60 * 60 * 12; // 12h
const LIST_TTL_SECONDS = 60 * 60 * 24; // 24h
const LIST_KEY = 'products:all';
const USE_LOCAL_FALLBACK = (process.env.PRODUCTS_FALLBACK_LOCAL ?? 'true') === 'true';

@Injectable()
export class ProductsService {
  private readonly client: FakeStoreClient;
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly cache: RedisService) {
    const base = process.env.FAKESTORE_BASE_URL || 'https://fakestoreapi.com';
    const timeout = parseInt(process.env.REQUEST_TIMEOUT_MS || '8000', 10);
    this.client = new FakeStoreClient(base, timeout, 3, 300);
  }

  private toDTO(p: any): ProductDTO {
    return {
      productId: p.id,
      title: p.title,
      image: p.image,
      price: p.price,
      review: p.rating ? { rate: p.rating.rate, count: p.rating.count } : null,
    };
  }

  private loadLocalProducts(): any[] {
    return Array.isArray(productsSample) ? productsSample : [];
  }

  async getByIdOrThrow(productId: number): Promise<ProductDTO> {
    const key = `product:${productId}`;
    const cached = await this.cache.getJSON<ProductDTO>(key);
    if (cached) return cached;

    try {
      const p = await this.client.getProductById(productId);
      if (p) {
        const dto = this.toDTO(p);
        await this.cache.setJSON(key, dto, ITEM_TTL_SECONDS);
        return dto;
      }
    } catch (e: any) {
      this.logger.error(`Provider falhou em getById ${productId}: ${e?.message || e}`);
    }

    if (USE_LOCAL_FALLBACK) {
      const all = await this.fetchAllProductsWithFallback();
      const found = all.find((x: any) => Number(x.id) === Number(productId));
      if (found) {
        const dto = this.toDTO(found);
        await this.cache.setJSON(key, dto, ITEM_TTL_SECONDS);
        return dto;
      }
    }

    throw new NotFoundException('Product not found');
  }

  private async fetchAllProductsWithFallback(): Promise<any[]> {
    const cached = await this.cache.getJSON<any[]>(LIST_KEY);
    if (cached && Array.isArray(cached)) return cached;

    try {
      const all = await this.client.getProducts();
      if (Array.isArray(all) && all.length) {
        await this.cache.setJSON(LIST_KEY, all, LIST_TTL_SECONDS);
        return all;
      }
    } catch (e: any) {
      this.logger.error(`Provider falhou em getProducts: ${e?.message || e}`);
    }

    if (USE_LOCAL_FALLBACK) {
      const local = this.loadLocalProducts();
      if (local.length) {
        await this.cache.setJSON(LIST_KEY, local, LIST_TTL_SECONDS);
        return local;
      }
    }

    throw new ServiceUnavailableException('Products provider unavailable');
  }

  async listPaginated(page = 1, limit = 10) {
    page = Number.isFinite(+page) && +page > 0 ? Math.floor(+page) : 1;
    limit = Number.isFinite(+limit) && +limit > 0 ? Math.min(Math.floor(+limit), 100) : 10;

    const all = await this.fetchAllProductsWithFallback();
    const total = all.length;

    const start = Math.min((page - 1) * limit, Math.max(total - 1, 0));
    const end = Math.min(start + limit, total);
    const slice = all.slice(start, end).map((p) => this.toDTO(p));

    return { items: slice, total, page, limit };
  }
}
