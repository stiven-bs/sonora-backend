# SONORA Backend

REST API for the SONORA music player. Built with Node.js, Express, MongoDB, Mongoose and JWT.

## Setup

1. Install Node.js 18 or newer and run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI`, a long random `JWT_SECRET`, and `CLIENT_URL` (the frontend origin; defaults in `app.js` also allow Live Server on port 5500).
4. Run `npm run seed` once to add the demo songs, five demo users and each user's default playlist.
5. Run `npm run dev`.

Base URL: `http://localhost:5000/api`

Demo accounts (all use `Sonora123!`): alex@sonora.demo, sara@sonora.demo, mike@sonora.demo, luna@sonora.demo, noah@sonora.demo.

## Authentication

For protected routes, send `Authorization: Bearer YOUR_TOKEN`. Get a token from `POST /auth/login` or `POST /auth/register`.

## Endpoints

### Health and authentication
- `GET /health`
- `POST /auth/register` — JSON: `email`, `password`, `username`, optional `displayName`
- `POST /auth/login` — JSON: `email`, `password`
- `GET /auth/me` — protected

### Profile (protected)
- `GET /profile`
- `PATCH /profile` — accepts `username`, `displayName`, `email`, `bio`; avatar can be sent as an image file field named `avatar` (multipart/form-data) or as an `avatar` URL string.

### Songs (public; optional token adds the current user's like state)
- `GET /songs?page=1&limit=30`
- `GET /songs?popular=true`
- `GET /songs?q=midnight`
- `GET /songs?genre=Electronic`
- `GET /songs/:id`
- `GET /songs/search?q=lana`
- `GET /songs/genres`

Song objects returned by song endpoints include `like` and `isLiked` booleans. These are computed for the authenticated user; they are not global fields stored on the Song document. Without a valid token both are `false`. The `popular` field is a global song property.

### Playlists (protected; owner-scoped)
- `GET /playlists` — includes the virtual `Liked Songs` playlist at the start of the array.
- `POST /playlists` — multipart/form-data with `title`, optional `description`, and optional image file `cover`; a URL string can also be sent as `cover`.
- `GET /playlists/:id`
- `GET /playlists/liked-songs` — details for the virtual Liked Songs playlist.
- `PATCH /playlists/:id` — update title/description and optional cover file or URL.
- `DELETE /playlists/:id`
- `POST /playlists/:id/songs` — JSON `{ "songId": "..." }`
- `DELETE /playlists/:id/songs/:songId`

The virtual playlist ID is the literal string `liked-songs`. It is not stored in MongoDB and cannot be edited or deleted. Like/unlike a song to add/remove it from this playlist. Regular playlist access is always scoped to the logged-in user.

Uploaded avatar and playlist cover images are limited to 5 MB and image MIME types. They are stored under `uploads/` and served from `/uploads/...`.

### Liked songs (protected)
- `GET /liked-songs`
- `PUT /liked-songs/:songId`
- `DELETE /liked-songs/:songId`
- `GET /liked-songs/:songId/status`

Likes are stored separately with a unique `(userId, songId)` index. The existing like/unlike endpoints remain in place.

## Postman

Import `SONORA.postman_collection.json`. Set `baseUrl` to `http://localhost:5000/api`. Login request automatically stores the returned token in the collection variable `token`. Requests requiring authentication use that variable.

## Notes

- The seed script is idempotent for songs, demo users and default playlists.
- Seed audio URLs are demo sample audio, not the actual commercial recordings. Replace them with audio you have rights to use before publishing.
- Seed artwork URLs are placeholders or album-art URLs; confirm availability before production.
- Do not commit `.env`. Change the demo passwords and use a unique JWT secret before deploying publicly.
- There is no admin panel or admin API.


## Bookmarks (per-user)
All bookmark routes require `Authorization: Bearer <token>`.

- `GET /api/bookmarks` — list the current user's bookmarked songs.
- `PUT /api/bookmarks/:songId` — bookmark a song (safe to repeat).
- `DELETE /api/bookmarks/:songId` — remove a bookmark.
- `GET /api/bookmarks/:songId/status` — check bookmark status.

Song list, search, and detail responses also include `bookmark` and `isBookmarked` for the authenticated user. These are computed from the user's Bookmark records; they are not shared Song fields.
