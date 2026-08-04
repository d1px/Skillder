# Skillder: The Ultimate Code Companion & Teaching Guide

### How a Matching Platform for Skill Sharing Works (Explained for Humans)

Welcome! If you are holding this guide, it means you want to understand how **Skillder** works—or explain it to someone else.

Whether you are a seasoned software developer or someone who has never written a single line of code in your life, this guide is written for you. We will bypass confusing jargon and explain the technology using real-world analogies, illustrations, and clear logic.

By the end of this guide, you will be able to explain exactly how a modern, real-time web, desktop, and mobile application functions under the hood.

---

## Table of Contents

1. [The Big Picture: What is Skillder?](#1-the-big-picture-what-is-skillder)
2. [The Architecture: The City of Skillder](#2-the-architecture-the-city-of-skillder)
3. [Multi-Platform Application Wrappers (Web, Desktop & Mobile)](#3-multi-platform-application-wrappers-web-desktop--mobile)
4. [The Three Folders: Who Does What?](#4-the-three-folders-who-does-what)
5. [How the Magic Works: Feature by Feature](#5-how-the-magic-works-feature-by-feature)
   - [A. Logins & Passwords (The Hotel Keycard)](#a-logins--passwords-the-hotel-keycard)
   - [B. Password Reset (The Disintegrating Secret Message)](#b-password-reset-the-disintegrating-secret-message)
   - [C. Onboarding & Profiles (Creating Your Avatar)](#c-onboarding--profiles-creating-your-avatar)
   - [D. The Swipe & Match Engine (The Cupid Rule)](#d-the-swipe--match-engine-the-cupid-rule)
   - [E. Real-Time Chat (The Direct Telephone Line)](#e-real-time-chat-the-direct-telephone-line)
   - [F. Sessions & Reviews (The Learning Contract)](#f-sessions--reviews-the-learning-contract)
   - [G. Premium Billing & Pricing Cards (The VIP Lounge & Price Shine Button)](#g-premium-billing--pricing-cards-the-vip-lounge--price-shine-button)
   - [H. WebGL Three.js Shader Lines (The Living Flowing Canvas)](#h-webgl-threejs-shader-lines-the-living-flowing-canvas)
   - [I. Admin Moderation & Safety (The Guard Desk)](#i-admin-moderation--safety-the-guard-desk)
   - [J. Horizon UI Executive Admin Cockpit (The Airport Control Tower)](#j-horizon-ui-executive-admin-cockpit-the-airport-control-tower)
   - [K. Smart AI Skill Matcher & 3D Interactive Robot (The Holographic Assistant)](#k-smart-ai-skill-matcher--3d-interactive-robot-the-holographic-assistant)
   - [L. Animated Background Vector Paths & 3D Tilt Cards (The Living Canvas & Holographic Cards)](#l-animated-background-vector-paths--3d-tilt-cards-the-living-canvas--holographic-cards)
6. [The Technology Dictionary: Jargon Translated](#6-the-technology-dictionary-jargon-translated)
7. [Why Our Code is Safe, Fast, and Clean](#7-why-our-code-is-safe-fast-and-clean)

---

## 1. The Big Picture: What is Skillder?

Imagine you want to learn how to play the guitar, and you are a fantastic chef who can teach anyone how to cook the perfect pasta.

In the old days, you’d have to put a flyer on a bulletin board at a local supermarket, hoping a guitar teacher who wanted to learn how to cook would walk past.

**Skillder** is a modern matching platform (like Tinder) designed to solve this exact problem:

- **You create a profile** listing what you can teach (your _Teach Skills_) and what you want to learn (your _Learn/Want Skills_).
- **You swipe through a deck of profiles.**
- If you swipe "Like" on someone, and they swipe "Like" on you, it's a **Match!**
- A private chat room opens up, allowing you to message each other, schedule a learning session, and review each other afterward.

Now, let's see how this concept is built in code.

---

## 2. The Architecture: The City of Skillder

If we think of Skillder as a miniature digital city, it has three primary sectors that must work together seamlessly:

```mermaid
graph TD
    Client[Client Apps: Web, Mac, PC, Android] <-->|Sends requests & receives answers| Server[Server: The Invisible Back Office]
    Server <-->|Stores & retrieves folders| Database[(Database: The Safe Vault)]
    Shared[Shared Package: The City Lawbook] -.->|Enforces rules on| Client
    Shared -.->|Enforces rules on| Server
```

1. **The Client (The Storefront):** This is the app you actually see on your phone, desktop window, or web browser. It’s the buttons, cards, swipeable deck, dark mode switch, and chat bubbles. It doesn't store data; it just displays it beautifully and listens to what you tap.
2. **The Server (The Back Office):** This is invisible. It lives in the cloud. When you click "Like" on a profile, the client doesn't make the match; it whispers to the server: _"Hey, User A just liked User B."_ The server decides if that makes a match, updates the records, and tells the client what to do next.
3. **The Shared Rules (The Lawbook):** To make sure the storefront and the back office never disagree (e.g. the storefront allowing a 1,000-character name when the back office only allows 50), they both read from a single, shared "lawbook" (`@skillder/shared`).

---

## 3. Multi-Platform Application Wrappers (Web, Desktop & Mobile)

Skillder is engineered to run seamlessly across all primary devices using targeted application wrappers:

1. **Native Desktop Application (Electron for macOS & Windows PC):**
   - **How it works:** Electron wraps the client inside a native desktop window (`BrowserWindow`) with custom macOS inset title bars, Windows frames, and native OS menu bars.
   - **Command:** `pnpm desktop:dev`
2. **Native Mobile Application (Capacitor for Android):**
   - **How it works:** Capacitor compiles the client static bundle directly into a native Android Webview inside an Android Studio Gradle project (`client/android/`).
   - **Command:** `pnpm mobile:sync` & `pnpm mobile:android`

---

## 4. The Three Folders: Who Does What?

If you open the Skillder folder on a computer, you will see three main project directories: `packages/shared`, `server`, and `client`. Here is exactly what they do:

### 📂 `packages/shared` (The Dictionary)

- **What it is:** The shared vocabulary.
- **Why it exists:** If the server defines a "user profile" one way, and the client expects it another way, the app crashes. This folder contains the definitions (called **Zod Schemas**) that both sides must import and obey.

### 📂 `server` (The Brain)

- **What it is:** The engine room. Built with **Node.js** and **Express 5**, it receives requests, processes database queries, manages safety rules, sends emails, and processes payments.

### 📂 `client` (The Face)

- **What it is:** The interface. Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js WebGL Shaders**, and **Electron/Capacitor** native wrappers.

---

## 5. How the Magic Works: Feature by Feature

### A. Logins & Passwords (The Hotel Keycard)

- **How it works:** When you log in, the server hands you a digital keycard (JSON Web Token / JWT) stored in a secure cookie. Every request sends this keycard so the bouncer (`auth.middleware.ts`) lets you in.

### B. Password Reset (The Disintegrating Secret Message)

- **How it works:** Forgotten password requests issue a single-use token with a 1-hour expiration timestamp sent via email (`email.service.ts`).

### C. Onboarding & Profiles (Creating Your Avatar)

- **How it works:** A 5-step wizard gathers profile pictures, bio, city location, and offered/desired skills verified against shared Zod schemas.

### D. The Swipe & Match Engine (The Cupid Rule)

- **How it works:** Right swipes create `Swipe` records. If reciprocal interest exists between both users, `swipe.service.ts` creates a `Match` document and unlocks private chat.

### E. Real-Time Chat (The Direct Telephone Line)

- **How it works:** `Socket.io` establishes persistent WebSocket connections (`socket/io.ts`), delivering live 1:1 messages, presence, and typing indicators instantly.

### F. Sessions & Reviews (The Learning Contract)

- **How it works:** Learning trades move through a state machine: `proposed` → `confirmed` → `completed`. Completed sessions unlock review ratings and verified skill endorsements (`endorsement.service.ts`).

### G. Premium Billing & Pricing Cards (The VIP Lounge & Price Shine Button)

- **How it works:** Subscriptions ($0 Free, $12 Gold, $24 Platinum) unlock match velocity metrics, Super Likes, and Profile Boosts. Tier price text features `.price-shine` CSS spring gradient animations that sweep across text on hover.

### H. WebGL Three.js Shader Lines (The Living Flowing Canvas)

- **How it works:** `ShaderAnimation` (`shader-lines.tsx`) compiles custom GPU Fragment Shaders in Three.js, rendering dynamic violet/cyan line waves. It uses `mix-blend-multiply` in Light Mode and `dark:mix-blend-screen` in Dark Mode for perfect theme visibility.

### I. Admin Moderation & Safety (The Guard Desk)

- **How it works:** Role-gated admin routes allow moderators to inspect user metrics, suspend bad actors, and resolve report complaints.

### J. Horizon UI Executive Admin Cockpit (The Airport Control Tower)

- **How it works:** Executive dashboard with live revenue charts, user governance tables, marketplace controls, and safety queues.

### K. Smart AI Skill Matcher & 3D Interactive Robot (The Holographic Assistant)

- **How it works:** Interactive 3D Spline scene integrated with real-time match compatibility vector scores (`compatibility.service.ts`).

### L. Animated Background Vector Paths & 3D Tilt Cards (The Living Canvas & Holographic Cards)

- **How it works:** Floating SVG vector paths (`FloatingPaths`) combine with GSAP 3D interactive tilt cards (`ParallaxCard`) and HSL mesh gradients (`AnimatedGradient`).

---

## 6. The Technology Dictionary: Jargon Translated

- **Zod:** A bouncer that checks ID cards to ensure data fits the exact schema before entering the database.
- **Mongoose & MongoDB:** MongoDB is a filing cabinet of JSON documents; Mongoose is the assistant that manages them.
- **Express 5:** The receptionist guiding incoming HTTP requests to their matching controller logic.
- **Socket.io:** Full-duplex WebSocket connection acting as a live walkie-talkie for instant chat.
- **Electron 34:** Desktop app wrapper turning web applications into native macOS & Windows desktop windows.
- **Capacitor 8:** Mobile app wrapper compiling web assets into native Android Webview apps.
- **Three.js WebGL:** GPU canvas engine rendering 3D graphics and mathematical line shaders.
- **Zustand:** Lightweight state store holding active user sessions and theme toggles.
- **Vite:** Lightning-fast bundler compiling React assets in milliseconds.
- **Docker:** Standard container packaging applications so they run identically everywhere.

---

## 7. Why Our Code is Safe, Fast, and Clean

1. **Single Source of Truth (`packages/shared`):** Validation rules live in one location shared by client and server.
2. **Seam Pattern:** Third-party providers (Cloudinary, Stripe, SMTP) sit behind environment seams so dev and test environments run safely with zero cost.
3. **Comprehensive Automated Test Suite:** Over 140 client and server unit tests run via Vitest (`pnpm test`), ensuring every release is rock solid.

---

### You are ready to teach!

You now hold the complete technical and architectural guide to **Skillder**. You can explain how the web, desktop (Mac/Windows), and mobile (Android) apps function, how real-time socket connections operate, and how WebGL shaders and pricing cards create a world-class user experience. Happy coding!
