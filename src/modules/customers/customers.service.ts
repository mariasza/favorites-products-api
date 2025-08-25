import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Customer } from './entities/customer.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly repo: Repository<Customer>,
  ) {}

  async create(data: { name: string; email: string; password: string; role?: 'ADMIN' | 'CLIENT' }) {
    const exists = await this.repo.findOne({ where: { email: data.email } });
    if (exists) throw new ConflictException('Email already in use');
    const passwordHash = await bcrypt.hash(data.password, 10);
    const entity = this.repo.create({ name: data.name, email: data.email, passwordHash, role: data.role ?? 'CLIENT' });
    return this.repo.save(entity);
  }

  async findAll(p: PaginationDto) {
    const qb = this.repo.createQueryBuilder('c');
    if (p.q) {
      qb.where('LOWER(c.name) LIKE :q OR LOWER(c.email) LIKE :q', { q: `%${p.q.toLowerCase()}%` });
    }
    const page = p.page ?? 1;
    const limit = p.limit ?? 10;
    qb.orderBy('c.created_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: string) {
    const found = await this.repo.findOne({ where: { id } });
    if (!found) throw new NotFoundException('Customer not found');
    return found;
  }

  async update(id: string, data: { name?: string; email?: string; password?: string; role?: 'ADMIN' | 'CLIENT' }) {
    const ent = await this.findOne(id);
    if (data.email && data.email !== ent.email) {
      const exists = await this.repo.findOne({ where: { email: data.email } });
      if (exists) throw new ConflictException('Email already in use');
      ent.email = data.email;
    }
    if (data.name) ent.name = data.name;
    if (data.role) ent.role = data.role;
    if (data.password) ent.passwordHash = await bcrypt.hash(data.password, 10);
    return this.repo.save(ent);
  }

  async remove(id: string) {
    const ent = await this.findOne(id);
    await this.repo.remove(ent);
  }
}
