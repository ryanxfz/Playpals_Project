import { describe, it, expect, beforeEach, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import userRoutes from '../../../db/routes/user.route';
import { testUserFactory, generateAuthToken, createAuthHeaders } from '../../setup/helpers';

// Create test app
const app = express();
app.use(express.json());
app.use('/api/user', userRoutes);

let mongoServer: MongoMemoryServer;

describe('User Routes Integration Tests', () => {
  beforeAll(async () => {
    // Start in-memory MongoDB instance
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    // Connect to the in-memory database
    await mongoose.connect(mongoUri);
  }, 30000); // 30 second timeout

  afterEach(async () => {
    // Clear all collections after each test
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  afterAll(async () => {
    // Close database connection
    await mongoose.connection.close();
    
    // Stop the in-memory MongoDB instance
    if (mongoServer) {
      await mongoServer.stop();
    }
  });
  describe('POST /api/user/register', () => {
    it('should register a new user successfully', async () => {
      const userData = testUserFactory.build({
        email: 'newuser@example.com',
        name: 'New User',
        password: 'password123'
      });

      const response = await request(app)
        .post('/api/user/register')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Registration successful');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.name).toBe(userData.name);
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should reject registration with existing email', async () => {
      const userData = testUserFactory.build({
        email: 'existing@example.com',
        name: 'Existing User',
        password: 'password123'
      });

      // Create user first
      await testUserFactory.create(userData);

      // Try to register with same email
      const response = await request(app)
        .post('/api/user/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('User already exists');
    });

    it('should reject registration with missing required fields', async () => {
      const response = await request(app)
        .post('/api/user/register')
        .send({
          email: 'test@example.com'
          // Missing name and password
        });

      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Registration failed');
    });
  });

  describe('POST /api/user/login', () => {
    it('should login with valid credentials', async () => {
      const userData = testUserFactory.build({
        email: 'login@example.com',
        password: 'password123'
      });

      // Create user first
      await testUserFactory.create(userData);

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: userData.email,
          password: userData.password
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should reject login with invalid credentials', async () => {
      const userData = testUserFactory.build({
        email: 'login@example.com',
        password: 'password123'
      });

      // Create user first
      await testUserFactory.create(userData);

      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: userData.email,
          password: 'wrongpassword'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('invalid credentials');
    });

    it('should reject login with non-existent user', async () => {
      const response = await request(app)
        .post('/api/user/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('invalid credentials');
    });
  });

  describe('GET /api/user/me', () => {
    it('should get current user with valid token', async () => {
      const user = await testUserFactory.create({
        email: 'currentuser@example.com'
      });

      const token = generateAuthToken(user._id, user.email);
      const headers = createAuthHeaders(token);

      const response = await request(app)
        .get('/api/user/me')
        .set(headers);

      expect(response.status).toBe(200);
      expect(response.body.email).toBe(user.email);
      expect(response.body.name).toBe(user.name);
      expect(response.body).not.toHaveProperty('password');
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/user/me');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('No token provided');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/user/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid token');
    });
  });

  describe('GET /api/user/', () => {
    it('should get all users', async () => {
      // Create multiple users
      await testUserFactory.create({ email: 'user1@example.com', name: 'User 1' });
      await testUserFactory.create({ email: 'user2@example.com', name: 'User 2' });

      const response = await request(app)
        .get('/api/user/');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GET /api/user/:id', () => {
    it('should get user by valid id', async () => {
      const user = await testUserFactory.create({
        email: 'getuser@example.com'
      });

      const response = await request(app)
        .get(`/api/user/${user._id}`);

      expect(response.status).toBe(200);
      expect(response.body.email).toBe(user.email);
      expect(response.body.name).toBe(user.name);
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '507f1f77bcf86cd799439011'; // Valid MongoDB ObjectId format

      const response = await request(app)
        .get(`/api/user/${fakeId}`);

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('User not found');
    });
  });

  describe('PUT /api/user/:id', () => {
    it('should update user successfully', async () => {
      const user = await testUserFactory.create({
        email: 'updateuser@example.com'
      });

      const updateData = {
        name: 'Updated Name',
        bio: 'Updated bio'
      };

      const response = await request(app)
        .put(`/api/user/${user._id}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe(updateData.name);
      expect(response.body.bio).toBe(updateData.bio);
    });
  });

  describe('DELETE /api/user/:id', () => {
    it('should delete user successfully', async () => {
      const user = await testUserFactory.create({
        email: 'deleteuser@example.com'
      });

      const response = await request(app)
        .delete(`/api/user/${user._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User deleted successfully');
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '507f1f77bcf86cd799439011'; // Valid MongoDB ObjectId format

      const response = await request(app)
        .delete(`/api/user/${fakeId}`);

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('User not found or already deleted');
    });
  });
});