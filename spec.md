# Specification

## Summary
**Goal:** Build Connecto, a dating app on the Internet Computer with profile creation, swipe-based discovery, matches, messaging, activity feed, and settings — with a warm rose/coral visual theme.

**Planned changes:**
- Backend Motoko actor with stable variables for user profiles (name, age, gender, photos, bio, interests, location), likes, match records, and messages; expose CRUD canister methods; mutual likes auto-create matches
- Internet Identity authentication; unauthenticated users prompted to sign in; first-time users redirected to a profile creation wizard (name, age, gender, bio, interests tags, up to 6 photo URLs)
- Discovery/Swipe feed showing one profile card at a time (primary photo, name, age, interests); Like and Pass actions; mutual like triggers a "It's a Match!" modal; empty state when feed is exhausted; discovery filtered by saved preferences (gender, age range) and excluding already-liked/passed/blocked/hidden profiles
- Matches screen listing all mutual matches with photo, name, and "Message" CTA; empty state when no matches exist
- Messaging screen per matched pair with chat-bubble layout ordered by timestamp; send and retrieve messages via on-demand fetch; only accessible to matched users
- Activity/Notifications feed listing recent events (new matches, received likes, new messages) in reverse-chronological order with user photo thumbnail and timestamp; tapping a match event navigates to that conversation
- Settings screen for editing profile fields, setting discovery preferences, toggling profile visibility, and blocking users
- Warm romantic theme: deep rose (#E8436A) and coral (#FF6B6B) accents, soft off-white background, rounded cards (≥16px radius), consistent typography, smooth swipe/like transition animations applied across all screens

**User-visible outcome:** Users can sign in with Internet Identity, set up a dating profile, swipe through other users, match with mutual likes, chat with matches, review activity notifications, and manage their profile and preferences — all within a polished rose/coral-themed UI.
