import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { ProductsService } from '../products/products.service';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite) private readonly repo: Repository<Favorite>,
    private readonly products: ProductsService,
  ) {}

  async add(customerId: string, productId: number): Promise<void> {
    await this.products.getByIdOrThrow(productId);
    try {
      const fav = this.repo.create({ customerId, productId });
      await this.repo.save(fav);
    } catch (e: any) {
      if (e.code === '23505') return;
      throw e;
    }
  }

  async remove(customerId: string, productId: number): Promise<void> {
    const res = await this.repo.delete({ customerId, productId });
    if (!res.affected) throw new NotFoundException('Favorite not found');
  }

  async list(customerId: string, p: PaginationDto) {
    const page = p.page ?? 1;
    const limit = p.limit ?? 10;

    const [rows, total] = await this.repo.findAndCount({
      where: { customerId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    });

    const details = await Promise.all(rows.map(r => this.products.getByIdOrThrow(r.productId)));
    return { items: details, total, page, limit };
  }
}
