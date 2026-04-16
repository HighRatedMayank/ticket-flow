const request = require('supertest');
const app = require('../src/app');
const dbHandler = require('./setup');
const User = require('../src/models/User');

beforeAll(async () => {
  await dbHandler.connect();
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('Auth Endpoints', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });
      
    expect(res.statusCode).toEqual(201);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data.user.name).toEqual('Test User');
  });

  it('should not register user with existing email', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'User 1', email: 'duplicate@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'User 2', email: 'duplicate@example.com', password: 'password123' });
      
    expect(res.statusCode).toEqual(400);
  });

  it('should login an existing user', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test User', email: 'login@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'login@example.com', password: 'password123' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toHaveProperty('accessToken');
  });

  it('should fail login with incorrect password', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test User', email: 'wrongpass@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'wrongpass@example.com', password: 'wrongpassword' });

    expect(res.statusCode).toEqual(401);
  });
});
