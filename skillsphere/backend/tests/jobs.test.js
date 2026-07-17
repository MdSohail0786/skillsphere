const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/server');
const User = require('../src/models/User');
const { generateAccessToken } = require('../src/utils/tokenUtils');

let clientToken, freelancerToken, clientId, jobId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsphere_test');

  const client = await User.create({
    name: 'Test Client', email: `client_${Date.now()}@test.com`,
    password: 'TestPass123', role: 'client', isEmailVerified: true,
  });
  clientId = client._id;
  clientToken = generateAccessToken({ userId: client._id, role: 'client' });

  const freelancer = await User.create({
    name: 'Test Freelancer', email: `fl_${Date.now()}@test.com`,
    password: 'TestPass123', role: 'freelancer', isEmailVerified: true,
  });
  freelancerToken = generateAccessToken({ userId: freelancer._id, role: 'freelancer' });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('Jobs API', () => {
  describe('POST /api/jobs', () => {
    it('should create a job as client', async () => {
      const res = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          title: 'Build a React App',
          description: 'We need a skilled developer to build a full-stack React application.',
          category: 'Web Development',
          skills: ['React', 'Node.js', 'MongoDB'],
          budget: JSON.stringify({ type: 'fixed', min: 50000, max: 100000, currency: 'INR' }),
          duration: '1-3-months',
          experienceLevel: 'intermediate',
        });
      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Build a React App');
      jobId = res.body.data._id;
    });

    it('should reject job creation by freelancer', async () => {
      const res = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${freelancerToken}`)
        .send({ title: 'Test', description: 'Test', category: 'Web', budget: JSON.stringify({ type: 'fixed', min: 1000, max: 5000 }) });
      expect(res.status).toBe(403);
    });

    it('should reject unauthenticated job creation', async () => {
      const res = await request(app).post('/api/jobs').send({ title: 'Test' });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/jobs', () => {
    it('should return public job list', async () => {
      const res = await request(app).get('/api/jobs');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should filter by category', async () => {
      const res = await request(app).get('/api/jobs?category=Web Development');
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/jobs/:id', () => {
    it('should return job details', async () => {
      const res = await request(app).get(`/api/jobs/${jobId}`);
      expect(res.status).toBe(200);
      expect(res.body.data._id).toBe(jobId);
    });

    it('should return 404 for non-existent job', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/jobs/${fakeId}`);
      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/jobs/my-jobs', () => {
    it('should return client\'s own jobs', async () => {
      const res = await request(app).get('/api/jobs/my-jobs').set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
