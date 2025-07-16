import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { signJwt, verifyJwt } from '../../../utils/jwt';

// Mock environment variable
const originalEnv = process.env;

describe('JWT Utils', () => {
  beforeEach(() => {
    // Reset environment variables
    process.env = { ...originalEnv };
    process.env.JWT_SECRET = 'test-secret-key';
  });

  afterEach(() => {
    // Restore original environment
    process.env = { ...originalEnv };
    process.env.JWT_SECRET = 'test-secret-key'; // Keep test secret available
  });

  describe('signJwt', () => {
    it('should create a valid JWT token', () => {
      const payload = { id: '123', email: 'test@example.com' };
      const token = signJwt(payload, '1h');
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should throw error when JWT_SECRET is not defined', () => {
      // Create a fresh require to bypass module caching
      jest.resetModules();
      delete process.env.JWT_SECRET;
      
      const { signJwt: signJwtFresh } = require('../../../utils/jwt');
      const payload = { id: '123', email: 'test@example.com' };
      
      expect(() => signJwtFresh(payload, '1h')).toThrow('JWT_SECRET is not defined in environment variables');
      
      // Restore environment
      process.env.JWT_SECRET = 'test-secret-key';
    });

    it('should create different tokens for different payloads', () => {
      const payload1 = { id: '123', email: 'test1@example.com' };
      const payload2 = { id: '456', email: 'test2@example.com' };
      
      const token1 = signJwt(payload1, '1h');
      const token2 = signJwt(payload2, '1h');
      
      expect(token1).not.toBe(token2);
    });

    it('should handle different expiration times', () => {
      const payload = { id: '123', email: 'test@example.com' };
      
      const token1h = signJwt(payload, '1h');
      const token1d = signJwt(payload, '1d');
      
      expect(token1h).toBeDefined();
      expect(token1d).toBeDefined();
      expect(token1h).not.toBe(token1d);
    });
  });

  describe('verifyJwt', () => {
    it('should verify a valid token', () => {
      const payload = { id: '123', email: 'test@example.com' };
      const token = signJwt(payload, '1h');
      
      const decoded = verifyJwt(token);
      
      expect(decoded).toBeDefined();
      expect(decoded).not.toBeNull();
      expect(decoded?.id).toBe('123');
      expect(decoded?.email).toBe('test@example.com');
    });

    it('should return null for invalid token', () => {
      const invalidToken = 'invalid.token.here';
      
      const decoded = verifyJwt(invalidToken);
      
      expect(decoded).toBeNull();
    });

    it('should return null for expired token', () => {
      // Create a token that expires immediately
      const payload = { id: '123', email: 'test@example.com' };
      const token = signJwt(payload, '0s');
      
      // Wait a bit to ensure expiration
      setTimeout(() => {
        const decoded = verifyJwt(token);
        expect(decoded).toBeNull();
      }, 100);
    });

    it('should throw error when JWT_SECRET is not defined', () => {
      // Create a fresh require to bypass module caching
      jest.resetModules();
      delete process.env.JWT_SECRET;
      
      const { verifyJwt: verifyJwtFresh } = require('../../../utils/jwt');
      const token = 'some.jwt.token';
      
      expect(() => verifyJwtFresh(token)).toThrow('JWT_SECRET is not defined in environment variables');
      
      // Restore environment
      process.env.JWT_SECRET = 'test-secret-key';
    });

    it('should return null for malformed token', () => {
      const malformedToken = 'not.a.valid.jwt.token';
      
      const decoded = verifyJwt(malformedToken);
      
      expect(decoded).toBeNull();
    });

    it('should verify token with correct structure', () => {
      const payload = { id: '123', email: 'test@example.com' };
      const token = signJwt(payload, '1h');
      
      const decoded = verifyJwt(token);
      
      expect(decoded).toBeDefined();
      expect(decoded).not.toBeNull();
      expect(typeof decoded).toBe('object');
      expect(decoded).toHaveProperty('id');
      expect(decoded).toHaveProperty('email');
      expect(decoded).toHaveProperty('iat'); // issued at
      expect(decoded).toHaveProperty('exp'); // expires at
    });
  });
});