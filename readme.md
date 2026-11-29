# Fungram API

REST API backend for the Fungram photo-sharing social app, built with Express, PostgreSQL, Cloudinary, JWT authentication, and Joi request validation.

## Tech Stack

- **Runtime & Framework:** Node.js (24.x), Express 4
- **Database:** PostgreSQL (`pg`)
- **Media Storage:** Cloudinary + Multer (JPEG/JPG/PNG, max 2 MB per file)
- **Authentication:** JWT access & refresh tokens (`jsonwebtoken`) + `bcryptjs`
- **Validation & Security:** `joi`, `helmet`, `cors`, `xss-clean`

## Project Structure

```text
fungram API/
├── index.js                 # App entrypoint & middleware setup
├── query.sql                # PostgreSQL schema & indexes
├── .env.example             # Environment variable template
└── src/
    ├── config/              # PostgreSQL pool & Cloudinary config
    ├── controllers/         # auth, user, post, comment controllers
    ├── helpers/             # JWT & standardized response helpers
    ├── middlewares/         # auth (protect), upload (multer), validate (Joi)
    ├── models/              # Parameterized SQL queries
    ├── routes/              # /api/v1/{auth,user,post,comment}
    └── validations/         # Joi schemas
```

## Getting Started

### 1. Prerequisites

- Node.js `24.x` or newer
- PostgreSQL database (local or hosted such as Neon)
- Cloudinary account

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=2525

PGUSER=postgres
PGHOST=localhost
PGDATABASE=fungram
PGPASSWORD=your_db_password
PGPORT=5432

SECRETE_KEY_JWT=your_jwt_secret_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key

API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_SECURE_DISTRIBUTION=domain.com
CLOUDINARY_UPLOAD_PREFIX=https://api.cloudinary.com
```

### 4. Setup Database

Run `query.sql` against your PostgreSQL database to create the `users`, `posts`, `contentimg`, and `comments` tables along with indexes.

### 5. Run the Server

```bash
# Development (with nodemon)
npm run dev

# Production
npm start

# Lint & auto-fix
npm run lint
```

By default, the API runs on `http://localhost:2525` with base path `/api/v1`.

## API Endpoints

Base URL: `/api/v1`

Protected routes require header:
`Authorization: Bearer <access_token>`

### Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user account |
| `POST` | `/auth/login` | Public | Login and receive access + refresh tokens |
| `POST` | `/auth/refreshToken` | Public | Exchange a valid refresh token for new tokens |

### Users (`/api/v1/user`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/user/me` | Bearer | Get authenticated user profile |
| `GET` | `/user?p=all` | Public | List verified users |
| `GET` | `/user/:nick` | Public | Get user profile by nickname |
| `PUT` | `/user/:id` | Bearer (owner) | Update profile fields and/or upload `user_photo` (`multipart/form-data`, max 2 MB) |

### Posts (`/api/v1/post`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/post` | Public | List paginated posts (`page`, `limit`, `sortby`, `sort`) |
| `GET` | `/post/:id` | Public | Get single post detail with `post_images` |
| `GET` | `/post/user/:id` | Public | List all posts by user ID |
| `POST` | `/post` | Bearer | Create post with 1 to 10 `post_image` files (`multipart/form-data`, max 2 MB each) |
| `PUT` | `/post/:id` | Bearer (owner) | Update post caption |
| `DELETE` | `/post/:id` | Bearer (owner) | Delete post and remove its images from Cloudinary |

### Comments (`/api/v1/comment`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/comment/:id` | Public | List comments for a post ID |
| `POST` | `/comment` | Bearer | Add a comment to a post |
| `DELETE` | `/comment/:id` | Bearer (owner) | Delete own comment |

## Response Format

Success response:

```json
{
  "status": "success",
  "statusCode": 200,
  "data": {},
  "message": "Posts retrieved successfully",
  "pagination": {
    "currentPage": 1,
    "limit": 10,
    "totalData": 25,
    "totalPage": 3
  }
}
```

Error response:

```json
{
  "status": "failed",
  "statusCode": 400,
  "message": "Validation error",
  "error": []
}
```
