# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "jwt_token"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "newemail@example.com",
  "password": "newpassword"
}
```

### Categories

#### Get All Categories
```http
GET /categories
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "cat_id",
      "name": "Mathematics",
      "description": "Math questions",
      "icon": "🔢",
      "color": "#3B82F6",
      "questionCount": 50,
      "isActive": true,
      "order": 1
    }
  ]
}
```

#### Get Single Category
```http
GET /categories/:id
```

#### Create Category (Admin Only)
```http
POST /categories
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Science",
  "description": "Science questions",
  "icon": "🔬",
  "color": "#10B981",
  "order": 1
}
```

#### Update Category (Admin Only)
```http
PUT /categories/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "isActive": false
}
```

#### Delete Category (Admin Only)
```http
DELETE /categories/:id
Authorization: Bearer <admin_token>
```

### Questions

#### Get Questions
```http
GET /questions?category=cat_id&difficulty=medium&page=1&limit=10
Authorization: Bearer <token>
```

**Query Parameters:**
- `category` (optional): Filter by category ID
- `difficulty` (optional): easy, medium, hard
- `tags` (optional): Comma-separated tags
- `search` (optional): Search in question text
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [
    {
      "_id": "q_id",
      "category": {
        "_id": "cat_id",
        "name": "Mathematics"
      },
      "question": "What is 2+2?",
      "options": [
        { "_id": "opt1", "text": "3", "isCorrect": false },
        { "_id": "opt2", "text": "4", "isCorrect": true }
      ],
      "explanation": "Basic addition",
      "difficulty": "easy",
      "points": 10,
      "tags": ["arithmetic"]
    }
  ]
}
```

#### Get Random Questions
```http
GET /questions/random?category=cat_id&difficulty=medium&limit=10
Authorization: Bearer <token>
```

#### Get Single Question
```http
GET /questions/:id
Authorization: Bearer <token>
```

#### Create Question (Admin Only)
```http
POST /questions
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "category": "cat_id",
  "question": "What is the capital of France?",
  "options": [
    { "text": "London", "isCorrect": false },
    { "text": "Paris", "isCorrect": true },
    { "text": "Berlin", "isCorrect": false },
    { "text": "Madrid", "isCorrect": false }
  ],
  "explanation": "Paris is the capital of France",
  "difficulty": "easy",
  "points": 10,
  "tags": ["geography", "europe"]
}
```

#### Update Question (Admin Only)
```http
PUT /questions/:id
Authorization: Bearer <admin_token>
Content-Type: application/json
```

#### Delete Question (Admin Only)
```http
DELETE /questions/:id
Authorization: Bearer <admin_token>
```

#### Bulk Import Questions (Admin Only)
```http
POST /questions/bulk
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "questions": [
    {
      "category": "cat_id",
      "question": "Question 1?",
      "options": [...],
      "difficulty": "easy"
    },
    {
      "category": "cat_id",
      "question": "Question 2?",
      "options": [...],
      "difficulty": "medium"
    }
  ]
}
```

### Progress & Quiz

#### Start Quiz Session
```http
POST /progress/start
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "cat_id",
  "mode": "quiz",
  "questionIds": ["q1", "q2", "q3"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "progress_id",
    "user": "user_id",
    "category": "cat_id",
    "mode": "quiz",
    "totalQuestions": 3,
    "status": "in-progress"
  }
}
```

#### Submit Answer
```http
POST /progress/:id/answer
Authorization: Bearer <token>
Content-Type: application/json

{
  "questionId": "q_id",
  "selectedOption": "option_id",
  "timeSpent": 15
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isCorrect": true,
    "correctOption": "option_id",
    "explanation": "Explanation text",
    "currentScore": 10
  }
}
```

#### Complete Quiz
```http
PUT /progress/:id/complete
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "progress_id",
    "totalQuestions": 10,
    "correctAnswers": 8,
    "wrongAnswers": 2,
    "percentage": 80,
    "score": 80,
    "status": "completed"
  }
}
```

#### Get Progress History
```http
GET /progress?category=cat_id&status=completed&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Single Progress
```http
GET /progress/:id
Authorization: Bearer <token>
```

### Statistics

#### Get User Stats
```http
GET /stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalQuizzes": 25,
    "totalQuestions": 250,
    "correctAnswers": 200,
    "wrongAnswers": 50,
    "overallAccuracy": 80,
    "currentStreak": 5,
    "longestStreak": 10,
    "categoryStats": [
      {
        "category": {
          "_id": "cat_id",
          "name": "Mathematics"
        },
        "totalQuizzes": 10,
        "averageScore": 85,
        "bestScore": 95
      }
    ]
  }
}
```

#### Get Leaderboard
```http
GET /stats/leaderboard?category=cat_id&limit=10
Authorization: Bearer <token>
```

#### Get Admin Dashboard Stats (Admin Only)
```http
GET /stats/admin/dashboard
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 100,
      "totalCategories": 5,
      "totalQuestions": 500,
      "totalQuizzes": 1000
    },
    "questionsByCategory": [...],
    "questionsByDifficulty": [...],
    "dailyEngagement": [...],
    "recentQuizzes": [...]
  }
}
```

#### Get All Users (Admin Only)
```http
GET /stats/admin/users?search=john&page=1&limit=10
Authorization: Bearer <admin_token>
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

### Common Error Codes

- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

No rate limiting currently implemented. Recommended for production:
- 100 requests per 15 minutes per IP for public endpoints
- 1000 requests per 15 minutes for authenticated endpoints

## Pagination

All list endpoints support pagination:
- Default: `page=1`, `limit=10`
- Max limit: 100

Response includes:
```json
{
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [...]
}
```

## Best Practices

1. Always include proper error handling
2. Use pagination for large datasets
3. Store tokens securely (never in localStorage for sensitive apps)
4. Validate all inputs on client side before sending
5. Use HTTPS in production
6. Implement request retry logic for failed requests

## Examples

### JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  localStorage.setItem('token', response.data.data.token);
  return response.data;
};

// Get categories
const getCategories = async () => {
  const response = await api.get('/categories');
  return response.data.data;
};

// Start quiz
const startQuiz = async (categoryId, questionIds) => {
  const response = await api.post('/progress/start', {
    category: categoryId,
    mode: 'quiz',
    questionIds
  });
  return response.data.data;
};
```

### cURL Examples

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@quizapp.com","password":"Admin@123"}'

# Get categories
curl http://localhost:5000/api/categories

# Create question (admin)
curl -X POST http://localhost:5000/api/questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "category": "cat_id",
    "question": "What is 2+2?",
    "options": [
      {"text": "3", "isCorrect": false},
      {"text": "4", "isCorrect": true}
    ],
    "difficulty": "easy"
  }'
```
