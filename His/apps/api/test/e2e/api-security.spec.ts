import { test, expect } from '@playwright/test';

test.describe('API Security Tests', () => {
  test.describe('Rate Limiting', () => {
    test('should allow requests within rate limit', async ({ request }) => {
      // Login first
      const loginResponse = await request.post('/api/v1/auth/login', {
        data: {
          username: 'opencode',
          password: '123456',
        },
      });
      
      expect(loginResponse.ok()).toBeTruthy();
      const { access_token } = await loginResponse.json();
      
      // Make multiple requests within limit
      for (let i = 0; i < 5; i++) {
        const response = await request.get('/api/v1/campuses', {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        });
        expect(response.ok()).toBeTruthy();
      }
    });

    test('should throttle excessive login attempts', async ({ request }) => {
      // Make many rapid login attempts
      let throttled = false;
      
      for (let i = 0; i < 15; i++) {
        const response = await request.post('/api/v1/auth/login', {
          data: {
            username: 'test',
            password: 'wrong',
          },
        });
        
        if (response.status() === 429) {
          throttled = true;
          break;
        }
      }
      
      expect(throttled).toBeTruthy();
    });
  });

  test.describe('Permission Control', () => {
    let adminToken: string;
    
    test.beforeAll(async ({ request }) => {
      const loginResponse = await request.post('/api/v1/auth/login', {
        data: {
          username: 'opencode',
          password: '123456',
        },
      });
      
      const { access_token } = await loginResponse.json();
      adminToken = access_token;
    });

    test('admin user should access protected endpoints', async ({ request }) => {
      const response = await request.get('/api/v1/campuses', {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      
      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);
    });

    test('should reject requests without token', async ({ request }) => {
      const response = await request.get('/api/v1/campuses');
      expect(response.status()).toBe(401);
    });

    test('should reject requests with invalid token', async ({ request }) => {
      const response = await request.get('/api/v1/campuses', {
        headers: {
          Authorization: 'Bearer invalid_token',
        },
      });
      expect(response.status()).toBe(401);
    });
  });
});
