# Woodcock

A social media blogging platform similar to Steemit, built with Next.js, TypeScript, and MongoDB.

## Features

- User registration and authentication
- Create and view blog posts
- Upvote and downvote system
- User profiles

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Set up environment variables in `.env.local`:
   ```
   NEXTAUTH_SECRET=your-secret-here
   NEXTAUTH_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/woodcock
   ```
4. Start MongoDB
5. Run the development server:
   ```
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

- Register a new account or login
- Create posts from the "Create Post" link
- View posts on the home page
- Vote on posts using the upvote/downvote buttons

## Build

```
npm run build
npm start
```

## Technologies Used

- Next.js 14
- TypeScript
- Tailwind CSS
- NextAuth.js
- MongoDB with Mongoose