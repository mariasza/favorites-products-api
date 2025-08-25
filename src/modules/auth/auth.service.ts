import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from '../customers/entities/customer.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  private sign(customer: Customer) {
    const payload = { sub: customer.id, email: customer.email, role: customer.role };
    const access_token = this.jwt.sign(payload, {
      secret: process.env.JWT_SECRET || 'super-secret',
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
    return {
      access_token,
      user: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    };
  }

  async signup(name: string, email: string, password: string) {
    const existing = await this.customers.findOne({ where: { email } });
    if (existing) throw new ConflictException('Email already in use');
    const passwordHash = await bcrypt.hash(password, 10);
    const entity = this.customers.create({ name, email, passwordHash, role: 'CLIENT' });
    const saved = await this.customers.save(entity);
    return this.sign(saved);
  }

  async login(email: string, password: string) {
    const user = await this.customers.findOne({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    return this.sign(user);
  }
}
