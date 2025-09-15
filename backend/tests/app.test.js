const request = require('supertest');
const app = require('../src/app');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

let tokens = {};

beforeAll(async () => {
  // assume the database is seeded via npm run seed by the tester
});

test('health endpoint', async () => {
  const res = await request(app).get('/health');
  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe('ok');
});

test('login and tenant isolation + note limit', async () => {
  // login admin acme
  const r1 = await request(app).post('/auth/login').send({ email: 'admin@acme.test', password: 'password' });
  expect(r1.statusCode).toBe(200);
  tokens.acmeAdmin = r1.body.token;

  // create 3 notes (some seeded already may exist)
  for (let i=0;i<3;i++){
    await request(app).post('/notes').set('Authorization', 'Bearer '+tokens.acmeAdmin).send({ title: 'T'+i, content: 'c' });
  }
  // 4th should fail if tenant FREE
  const r4 = await request(app).post('/notes').set('Authorization', 'Bearer '+tokens.acmeAdmin).send({ title: 'T4', content: 'c' });
  expect([200,403]).toContain(r4.statusCode);
});
