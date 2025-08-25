import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { UpdateCustomerDto } from './dtos/update-customer.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('customers')
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new customer',
    description: 'Creates a new customer (admin only).',
  })
  @ApiBody({
    type: CreateCustomerDto,
    examples: {
      valid: {
        summary: 'Valid body',
        value: {
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'secret123',
          role: 'CLIENT',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Customer successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  create(@Body() body: CreateCustomerDto) {
    return this.service.create(body);
  }

  @Get()
  @ApiOperation({
    summary: 'List customers with pagination',
    description: 'Returns a paginated list of customers.',
  })
  @ApiResponse({ status: 200, description: 'List of customers.' })
  list(@Query() p: PaginationDto) {
    return this.service.findAll(p);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID', description: 'Returns a customer by their ID.' })
  @ApiResponse({ status: 200, description: 'Customer found.' })
  @ApiResponse({ status: 404, description: 'Customer not found.' })
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer', description: 'Updates a customer by their ID.' })
  @ApiBody({
    type: UpdateCustomerDto,
    examples: {
      valid: {
        summary: 'Valid body',
        value: {
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'newpass123',
          role: 'ADMIN',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Customer updated.' })
  @ApiResponse({ status: 404, description: 'Customer not found.' })
  update(@Param('id') id: string, @Body() body: UpdateCustomerDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete customer', description: 'Deletes a customer by their ID.' })
  @ApiResponse({ status: 200, description: 'Customer deleted.' })
  @ApiResponse({ status: 404, description: 'Customer not found.' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
