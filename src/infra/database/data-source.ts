import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { Customer } from '../../modules/customers/entities/customer.entity';
import { Favorite } from '../../modules/favorites/entities/favorite.entity';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'app',
  password: process.env.DB_PASSWORD || 'app',
  database: process.env.DB_NAME || 'app',
  entities: [Customer, Favorite],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: false
});

export default AppDataSource;
