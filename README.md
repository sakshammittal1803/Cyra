# Cyra

Hey there! 👋 Welcome to the Cyra monorepo.

This project is a multi-platform ecosystem that includes a few different moving parts. We originally built this to house several interconnected apps, ranging from a core user-facing app (with partner linking and wellness tracking) to a full-fledged merchant and consultant ecosystem.

Since there are quite a few pieces here, this guide will give you a quick lay of the land so you know where everything is.

## What's in the box?

You'll notice four main folders in the repository. Here's what each one does:

- **`Cyra/`**: This is the core application. It handles the main user experience, including features like Google OAuth, partner linking (via secure QR codes and unique partner codes), and wellness/cycle tracking. 
- **`cyra-consultant/`**: The consultant portal. This allows professionals or consultants to interact with the platform.
- **`cyra-merchant-backend/`**: A Node.js/Express backend powering the merchant side of things. It handles real-time orders via Socket.io, menu management, and Firebase integration.
- **`cyra-merchant-frontend/`**: The dashboard and UI for merchants to manage their restaurants, see incoming orders, and update their menus.

## Tech Stack

Across the different projects, we primarily rely on:
- **Frontend:** React / Vite
- **Backend:** Node.js, Express, Socket.io
- **Database & Auth:** Firebase (Authentication, Firestore, Realtime Database)
- **Deployment:** Vercel (frontend & serverless backend)

## Getting Up and Running

Since this is a monorepo containing multiple distinct apps, you'll need to set up the ones you actually want to work on. 

1. **Clone the repo**
   ```bash
   git clone https://github.com/your-username/cyra.git
   cd cyra
   ```

2. **Set up environment variables**
   Each project folder has its own `.env.example` (or you can create an `.env` file based on the config files). You'll need to plug in your own Firebase and Google credentials. *Note: For security reasons, all API keys have been scrubbed from this public repository.*

3. **Install dependencies and run**
   Pick the app you want to run, hop into its directory, install the packages, and start the dev server. For example:
   ```bash
   cd cyra-merchant-frontend
   npm install
   npm run dev
   ```

## Contributing

If you're looking to contribute, feel free to fork the project and submit a PR. Make sure to keep your API keys out of your commits!

Hit me up if you run into any issues getting the local environments spun up. Enjoy exploring the code! 🚀
