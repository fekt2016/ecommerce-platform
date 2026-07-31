import { describe, it, expect, beforeAll } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app';

const hasDatabase = !!process.env.TEST_MONGODB_URI;

describe('Authentication', () => {
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  };

  beforeAll(async () => {
    if (hasDatabase) {
      const collections = await mongoose.connection.db?.listCollections().toArray();
      const userCollection = collections?.find((c) => c.name === 'users');
      if (userCollection) {
        await mongoose.connection.db?.dropCollection('users');
      }
    }
  });

  it('should require name for registration', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'incomplete@example.com', password: 'password123' });
    expect(res.status).toBe(400);
  });

  it('should require min 8 char password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Short', email: 'short@example.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  (hasDatabase ? describe : describe.skip)('with database', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should not register duplicate email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email, password: testUser.password });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should reject invalid password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUser.email, password: 'wrongpassword' });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'password123' });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
