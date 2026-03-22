#!/usr/bin/env node

/**
 * CORS Test Script
 * Tests if the auth/login endpoint returns proper CORS headers
 */

const http = require('http');
const https = require('https');

// Test configurations
const tests = [
  {
    name: 'Test 1: OPTIONS preflight to /api/auth/login from Vercel',
    method: 'OPTIONS',
    path: '/api/auth/login',
    origin: 'https://karkhana-react.vercel.app',
    host: 'localhost',
    port: 5000
  },
  {
    name: 'Test 2: POST login request from Vercel',
    method: 'POST',
    path: '/api/auth/login',
    origin: 'https://karkhana-react.vercel.app',
    host: 'localhost',
    port: 5000,
    body: JSON.stringify({ email: 'test@example.com', password: 'password123' })
  },
  {
    name: 'Test 3: OPTIONS preflight to /api/auth/login from localhost',
    method: 'OPTIONS',
    path: '/api/auth/login',
    origin: 'http://localhost:3000',
    host: 'localhost',
    port: 5000
  }
];

function makeRequest(test) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: test.host,
      port: test.port,
      path: test.path,
      method: test.method,
      headers: {
        'Content-Type': 'application/json',
        'Origin': test.origin
      }
    };

    console.log(`\n${test.name}`);
    console.log(`Request: ${test.method} ${options.hostname}:${options.port}${options.path}`);
    console.log(`Origin: ${test.origin}`);

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log(`Status: ${res.statusCode}`);
        console.log('CORS Headers:');
        console.log(`  Access-Control-Allow-Origin: ${res.headers['access-control-allow-origin']}`);
        console.log(`  Access-Control-Allow-Methods: ${res.headers['access-control-allow-methods']}`);
        console.log(`  Access-Control-Allow-Headers: ${res.headers['access-control-allow-headers']}`);
        console.log(`  Access-Control-Allow-Credentials: ${res.headers['access-control-allow-credentials']}`);

        // Check if CORS headers are present
        const hasCorsHeaders = res.headers['access-control-allow-origin'] === test.origin;
        console.log(`CORS Check: ${hasCorsHeaders ? '✅ PASS' : '❌ FAIL'}`);

        if (res.statusCode === 200 || res.statusCode === 400 || res.statusCode === 401) {
          resolve({ success: hasCorsHeaders });
        } else if (res.statusCode !== 200) {
          console.log('Response:', data);
        }

        resolve({ success: hasCorsHeaders });
      });
    });

    req.on('error', (error) => {
      console.log(`Error: ${error.message}`);
      reject(error);
    });

    if (test.body) {
      req.write(test.body);
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 CORS Test Suite');
  console.log('==================\n');

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const result = await makeRequest(test);
      if (result.success) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.log(`❌ FAIL - Connection Error`);
      failed++;
    }
  }

  console.log(`\n\n📊 Results: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(console.error);
