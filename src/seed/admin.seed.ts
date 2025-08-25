import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import AppDataSource from '../infra/database/data-source';
import { Customer } from '../modules/customers/entities/customer.entity';

dotenv.config();

async function run() {
  const ds: DataSource = await AppDataSource.initialize();
  try {
    const repo = ds.getRepository(Customer);
    const email = 'admin@aiq.local';
    const exists = await repo.findOne({ where: { email } });
    if (exists) {
      console.log('Admin já existe:', email);
      return;
    }
    const admin = repo.create({
      name: 'Admin',
      email,
      passwordHash: await bcrypt.hash('Admin123!', 10),
      role: 'ADMIN',
    });
    await repo.save(admin);
    console.log('Admin criado:', email, 'senha: Admin123!');
  } finally {
    await ds.destroy();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
