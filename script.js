import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';

// Custom metric untuk response time
const responseTime = new Trend('response_time');

// Konfigurasi test
export const options = {
    stages: [
        { duration: '10s', target: 50 },   // Ramp up ke 50 VU dalam 10 detik
        { duration: '50s', target: 100 },  // Ramp up ke 100 VU dalam 50 detik
        { duration: '10s', target: 0 },    // Ramp down ke 0 VU dalam 10 detik
    ],
    thresholds: {
        'http_req_duration': ['p(95)<200'], // 95th percentile harus <= 200ms
        'http_req_failed': ['rate<0.01'],   // Error rate harus < 1%
    },
};

// Base URL API
const BASE_URL = 'http://localhost:3000';

export default function () {
    // Melakukan GET request ke endpoint categories
    const response = http.get(`${BASE_URL}/api/categories`);

    // Record response time ke custom metric
    responseTime.add(response.timings.duration);

    // Checks untuk memvalidasi response
    check(response, {
        'status adalah 200': (r) => r.status === 200,
        'response time < 200ms': (r) => r.timings.duration < 200,
        'response body tidak kosong': (r) => r.body.length > 0,
        'content-type adalah JSON': (r) => r.headers['Content-Type']?.includes('application/json'),
    });

    // Optional: Log response untuk debugging (uncomment jika diperlukan)
    // console.log(`Response status: ${response.status}, Duration: ${response.timings.duration}ms`);
}