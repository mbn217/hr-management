# API Documentation

Complete API reference for the HR Management REST API.

Base URL: `http://localhost:3000`

## 📋 Table of Contents

- [Authentication](#authentication)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Health Endpoints](#health-endpoints)
- [Users API](#users-api)
- [Posts API](#posts-api)

---

## Authentication

Currently, the API does not require authentication. This can be added later using JWT or other authentication strategies.

---

## Response Format

### Success Response

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": { ... }
}
```

### Error Response

```json
{
  "statusCode": 400,
  "timestamp": "2024-01-01T12:00:00.000Z",
  "path": "/users",
  "method": "POST",
  "error": "Bad Request",
  "message": "Validation error message"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 204 | No Content (successful deletion) |
| 400 | Bad Request (validation error) |
| 404 | Not Found |
| 409 | Conflict (duplicate entry) |
| 500 | Internal Server Error |

---

## Health Endpoints

### Welcome Message

**GET** `/`

Returns a welcome message.

**Response:**

```json
"Welcome to HR Management API!"
```

### Health Check

**GET** `/health`

Check if the API is running and healthy.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 123.45
}
```

---

## Users API

### Create User

**POST** `/users`

Create a new user.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john.doe@example.com"
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format, max 100 characters, must be unique

**Success Response (201):**

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@example.com",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

**Error Response (400):**

```json
{
  "statusCode": 400,
  "message": ["email must be a valid email"],
  "error": "Bad Request"
}
```

**Error Response (409):**

```json
{
  "statusCode": 409,
  "message": "Email already exists",
  "error": "Conflict"
}
```

---

### Get All Users

**GET** `/users`

Retrieve all users with their posts.

**Response (200):**

```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "createdAt": "2024-01-01T12:00:00.000Z",
    "updatedAt": "2024-01-01T12:00:00.000Z",
    "posts": [
      {
        "id": 1,
        "title": "First Post",
        "content": "Content here",
        "userId": 1,
        "createdAt": "2024-01-01T12:00:00.000Z",
        "updatedAt": "2024-01-01T12:00:00.000Z"
      }
    ]
  }
]
```

---

### Get User by ID

**GET** `/users/:id`

Retrieve a specific user by ID with their posts.

**URL Parameters:**
- `id` (integer, required): User ID

**Response (200):**

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john.doe@example.com",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z",
  "posts": [...]
}
```

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "User with ID 999 not found",
  "error": "Not Found"
}
```

---

### Update User

**PATCH** `/users/:id`

Update an existing user.

**URL Parameters:**
- `id` (integer, required): User ID

**Request Body (all fields optional):**

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com"
}
```

**Response (200):**

```json
{
  "id": 1,
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:30:00.000Z"
}
```

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "User with ID 999 not found",
  "error": "Not Found"
}
```

**Error Response (409):**

```json
{
  "statusCode": 409,
  "message": "Email already exists",
  "error": "Conflict"
}
```

---

### Delete User

**DELETE** `/users/:id`

Delete a user. All posts belonging to the user will also be deleted (CASCADE).

**URL Parameters:**
- `id` (integer, required): User ID

**Response (204):**

No content (successful deletion)

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "User with ID 999 not found",
  "error": "Not Found"
}
```

---

## Posts API

### Create Post

**POST** `/posts`

Create a new post.

**Request Body:**

```json
{
  "title": "My First Post",
  "content": "This is the content of my first post.",
  "userId": 1
}
```

**Validation Rules:**
- `title`: Required, 3-200 characters
- `content`: Required, min 10 characters
- `userId`: Required, must be a valid existing user ID

**Success Response (201):**

```json
{
  "id": 1,
  "title": "My First Post",
  "content": "This is the content of my first post.",
  "userId": 1,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

**Error Response (400):**

```json
{
  "statusCode": 400,
  "message": "Invalid user ID provided",
  "error": "Bad Request"
}
```

---

### Get All Posts

**GET** `/posts`

Retrieve all posts with their user information.

**Query Parameters (optional):**
- `userId` (integer): Filter posts by user ID

**Examples:**
- `GET /posts` - Get all posts
- `GET /posts?userId=1` - Get all posts by user ID 1

**Response (200):**

```json
[
  {
    "id": 1,
    "title": "My First Post",
    "content": "This is the content of my first post.",
    "userId": 1,
    "createdAt": "2024-01-01T12:00:00.000Z",
    "updatedAt": "2024-01-01T12:00:00.000Z",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john.doe@example.com",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
]
```

---

### Get Post by ID

**GET** `/posts/:id`

Retrieve a specific post by ID with user information.

**URL Parameters:**
- `id` (integer, required): Post ID

**Response (200):**

```json
{
  "id": 1,
  "title": "My First Post",
  "content": "This is the content of my first post.",
  "userId": 1,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com"
  }
}
```

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "Post with ID 999 not found",
  "error": "Not Found"
}
```

---

### Update Post

**PATCH** `/posts/:id`

Update an existing post.

**URL Parameters:**
- `id` (integer, required): Post ID

**Request Body (all fields optional):**

```json
{
  "title": "Updated Post Title",
  "content": "Updated content here.",
  "userId": 2
}
```

**Response (200):**

```json
{
  "id": 1,
  "title": "Updated Post Title",
  "content": "Updated content here.",
  "userId": 2,
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:30:00.000Z"
}
```

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "Post with ID 999 not found",
  "error": "Not Found"
}
```

**Error Response (400):**

```json
{
  "statusCode": 400,
  "message": "Invalid user ID provided",
  "error": "Bad Request"
}
```

---

### Delete Post

**DELETE** `/posts/:id`

Delete a post.

**URL Parameters:**
- `id` (integer, required): Post ID

**Response (204):**

No content (successful deletion)

**Error Response (404):**

```json
{
  "statusCode": 404,
  "message": "Post with ID 999 not found",
  "error": "Not Found"
}
```

---

## Testing with cURL

### Complete Example Flow

```bash
# 1. Create a user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'

# 2. Get all users
curl http://localhost:3000/users

# 3. Create a post for that user
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"First Post","content":"This is my first post!","userId":1}'

# 4. Get all posts
curl http://localhost:3000/posts

# 5. Get posts by user
curl http://localhost:3000/posts?userId=1

# 6. Update the post
curl -X PATCH http://localhost:3000/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Title"}'

# 7. Delete the post
curl -X DELETE http://localhost:3000/posts/1

# 8. Delete the user
curl -X DELETE http://localhost:3000/users/1
```

---

## Postman Collection

Import the `postman_collection.json` file into Postman for easy testing of all endpoints.

---

**For more information, see the main [README.md](README.md)**

