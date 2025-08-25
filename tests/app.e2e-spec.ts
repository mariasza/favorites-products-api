import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import request from 'supertest';
import { DataSource } from 'typeorm';
import AppDataSource from '../src/infra/database/data-source';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

describe('App E2E', () => {
  let app: INestApplication;
  let ds: DataSource;
  let token: string;

  beforeAll(async () => {
    ds = await AppDataSource.initialize();
    await ds.runMigrations();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    const config = new DocumentBuilder().setTitle('test').addBearerAuth().build();
    const doc = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('/docs', app, doc);
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
    if (ds) await ds.destroy();
  });

  it('signup + login', async () => {
    const email = 'e2e@example.com';
    const password = 'Password1!';

    const signup = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ name: 'E2E', email, password })
      .expect(201);

    expect(signup.body).toHaveProperty('access_token');

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    token = login.body.access_token;
    expect(token).toBeTruthy();
  });

  it('favorites flow', async () => {
    await request(app.getHttpServer())
      .post('/me/favorites')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: 1 })
      .expect(201);

    const list = await request(app.getHttpServer())
      .get('/me/favorites')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(Array.isArray(list.body.items)).toBe(true);
    expect(list.body.items.length).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .delete('/me/favorites/1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
