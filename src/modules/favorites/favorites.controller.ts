import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { IsInt, IsPositive } from 'class-validator';

class AddFavoriteDto {
  @IsInt()
  @IsPositive()
  productId!: number;
}

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class FavoritesController {
  constructor(private readonly service: FavoritesService) {}

  @Get('me/favorites')
  @ApiOperation({
    summary: 'List authenticated user favorites',
    description: "Returns a paginated list of the user's favorite products.",
  })
  @ApiResponse({ status: 200, description: 'List of favorite products.' })
  async myFavorites(@CurrentUser() user: JwtUser, @Query() p: PaginationDto) {
    return this.service.list(user.sub, p);
  }

  @Post('me/favorites')
  @ApiOperation({
    summary: 'Add product to favorites',
    description: "Adds a product to the authenticated user's favorites.",
  })
  @ApiBody({ schema: { example: { productId: 1 } } })
  @ApiResponse({ status: 201, description: 'Product added to favorites.' })
  @ApiResponse({ status: 400, description: 'Invalid product ID.' })
  async add(@CurrentUser() user: JwtUser, @Body() body: AddFavoriteDto) {
    await this.service.add(user.sub, body.productId);
    return { status: 'ok' };
  }

  @Delete('me/favorites/:productId')
  @ApiOperation({
    summary: 'Remove product from favorites',
    description: "Removes a product from the authenticated user's favorites.",
  })
  @ApiResponse({ status: 200, description: 'Product removed from favorites.' })
  @ApiResponse({ status: 404, description: 'Product not found in favorites.' })
  async remove(@CurrentUser() user: JwtUser, @Param('productId', ParseIntPipe) productId: number) {
    await this.service.remove(user.sub, productId);
    return { status: 'ok' };
  }
}
