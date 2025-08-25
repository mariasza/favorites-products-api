import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  async list(@Query() p: PaginationDto) {
    const page = p.page ?? 1;
    const limit = p.limit ?? 10;
    return this.service.listPaginated(page, limit);
  }
}
