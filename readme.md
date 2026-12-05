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

Run `query.sql` against your PostgreSQL database to create the `users`, `refresh_tokens`, `posts`, `post_media`, `follows`, `likes`, `comments`, `stories`, `saved_posts`, `notifications`, `conversations`, `conversation_participants`, and `messages` tables along with indexes.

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
| `POST` | `/auth/logout` | Public | Revoke refresh token |

### Users (`/api/v1/user`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/user/me` | Bearer | Get authenticated user profile with follower/following counts |
| `GET` | `/user/search?q=` | Public | Search verified users by username or display name |
| `GET` | `/user?p=all` | Public (optional Bearer) | List verified users with `is_following` |
| `GET` | `/user/:nick` | Public (optional Bearer) | Get user profile by username with counts and `is_following` |
| `GET` | `/user/:id/followers` | Public | List followers for a user |
| `GET` | `/user/:id/following` | Public | List accounts followed by a user |
| `POST` | `/user/:id/follow` | Bearer | Toggle follow/unfollow for a user |
| `PUT` | `/user/:id` | Bearer (owner) | Update profile fields and/or upload `avatar_url` (`multipart/form-data`, max 2 MB) |

### Posts (`/api/v1/post`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/post` | Public (optional Bearer) | List paginated posts with `likes_count`, `is_liked`, `is_saved` |
| `GET` | `/post/saved/me` | Bearer | List saved/bookmarked posts of authenticated user |
| `GET` | `/post/:id` | Public (optional Bearer) | Get single post detail with `post_images`, `likes_count`, `is_liked`, `is_saved` |
| `GET` | `/post/user/:id` | Public | List all posts by user ID |
| `POST` | `/post` | Bearer | Create post with 1 to 10 `post_image` files (`multipart/form-data`, max 2 MB each) |
| `POST` | `/post/:id/like` | Bearer | Toggle like/unlike on a post |
| `POST` | `/post/:id/save` | Bearer | Toggle save/unsave (bookmark) on a post |
| `PUT` | `/post/:id` | Bearer (owner) | Update post caption |
| `DELETE` | `/post/:id` | Bearer (owner) | Delete post and remove its images from Cloudinary |

### Comments (`/api/v1/comment`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/comment/:id` | Public | List comments for a post ID |
| `POST` | `/comment` | Bearer | Add a comment to a post |
| `DELETE` | `/comment/:id` | Bearer (owner) | Delete own comment |

### Stories (`/api/v1/story`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/story` | Bearer | List active stories (24h) from followed users and self |
| `POST` | `/story` | Bearer | Create story with `story_image` (`multipart/form-data`, max 2 MB) and optional `story_caption` (max 200 chars) |
| `DELETE` | `/story/:id` | Bearer (owner) | Delete own story and remove its image from Cloudinary |

### Notifications (`/api/v1/notifications`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/notifications` | Bearer | List paginated notifications for authenticated user |
| `PATCH` | `/notifications/read` | Bearer | Mark specific notification `ids` or all unread notifications as read |

### Conversations (`/api/v1/conversations`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/conversations` | Bearer | List conversations of authenticated user |
| `POST` | `/conversations` | Bearer | Find or create conversation with `participant_id` |
| `GET` | `/conversations/:id/messages` | Bearer | List messages in a conversation |
| `POST` | `/conversations/:id/messages` | Bearer | Send a message (`body` and/or `media_url`) |
| `PATCH` | `/conversations/:id/read` | Bearer | Mark conversation as read |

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
