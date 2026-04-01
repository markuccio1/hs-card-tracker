# Borderless App Visual Concept (Based on Guide)

This concept translates `borderless-app-guide-en.md` into a practical visual blueprint you can hand to design and engineering.

## Product Positioning

**Borderless** is a conversation-first international social app.
Users discover people only outside their own country, start through prompts and rooms, and chat with in-thread translation.

## Core App Structure

Bottom navigation (persistent):

- Explore
- Rooms
- Chats
- Profile

Primary user loop:

1. Onboard (language + intent + vibe + starter prompt)
2. Enter Explore or Rooms
3. Open conversation request
4. Start 1:1 chat with translation controls
5. Unlock Instagram only through mutual consent

## Visual Direction

- Theme: warm dark mode with bright accent colors for actions
- UI personality: social and calm, not gamified dating
- Card style: rounded cards, soft elevation, clear spacing
- Interaction priority: text and context over profile photos

Suggested palette:

- Background: `#0F1221`
- Surface: `#171B2E`
- Surface Elevated: `#1F2540`
- Primary Accent: `#6EA8FE`
- Secondary Accent: `#7CE3C9`
- Success: `#4CD964`
- Warning: `#FFB020`
- Error: `#FF5A5F`
- Text Primary: `#F4F6FF`
- Text Secondary: `#A9B0C7`

## High-Level Wireflow

```text
Welcome
  -> Language Setup (1/4)
  -> Discovery Preferences (2/4)
  -> Conversation Style (3/4)
  -> Starter Prompt (4/4)
  -> Explore (default landing)
     -> Open Room
     -> Open Conversation Request
        -> Chat
           -> Translate / Show Original
           -> Contact Unlock Request
           -> Report / Block
```

## Screen Concepts

### 1) Welcome

```text
┌──────────────────────────────────┐
│             Borderless           │
│                                  │
│         Talk beyond borders      │
│                                  │
│ Meet people from other countries │
│ with translation in every chat.  │
│                                  │
│            [ Start ]             │
│         [ How it works ]         │
└──────────────────────────────────┘
```

### 2) Onboarding (4-step)

- Step 1: Language chips (multi-select)
- Step 2: Discovery intent toggles
- Step 3: Vibe cards (casual, deep, language practice, local advice)
- Step 4: Starter prompt picker

Design notes:

- Keep each step under 20 seconds completion
- Large tap targets for one-hand usage
- Sticky CTA at bottom (`Continue`)

### 3) Explore

```text
┌──────────────────────────────────┐
│ Good evening, David          🔍  │
│ [ Search topic or country      ] │
├──────────────────────────────────┤
│ [English] [Travel] [Gaming]      │
│ [Culture] [Night talk]           │
├──────────────────────────────────┤
│ Open channels                    │
│ ┌──────────────────────────────┐ │
│ │ Japan • Anime & games        │ │
│ │ 14 active • EN / JP          │ │
│ │                    [ Join ]  │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ Brazil • Late night talk     │ │
│ │  9 active • PT / EN          │ │
│ │                    [ Join ]  │ │
│ └──────────────────────────────┘ │
├──────────────────────────────────┤
│ Suggested people              >  │
│ Explore  Rooms  Chats  Profile   │
└──────────────────────────────────┘
```

### 4) Rooms

- Tabs: All / Language / Topic
- Room cards show online count + country diversity
- Single CTA: `Enter room`

### 5) Conversation Request

Core card includes:

- Name + country
- Spoken languages
- Selected topic intent
- Starter prompt preview
- Actions: `Reply now`, `Save for later`, `Not for me`

### 6) Chat (Translation In-Thread)

```text
┌──────────────────────────────────┐
│ <- Lea 🇫🇷             online 🔒 ⋮ │
├──────────────────────────────────┤
│ Hello! I want to visit Germany.  │
│ [ Translate ]                    │
│                                  │
│ Hi! You should try Wiesbaden.    │
│                                  │
│ System: contact sharing locked   │
├──────────────────────────────────┤
│ [ Write message... ]  🌐  🎤  ➤  │
└──────────────────────────────────┘
```

Translation behavior:

- Toggle between translated/original at message level
- Show source language badge
- Cache translations per target language in backend metadata

### 7) Private Contact Unlock

Mutual consent pattern:

- User enters Instagram handle
- Sends unlock request
- Handle remains hidden until both sides accept
- Add cancellation and timeout state

### 8) Profile + Safety

Sections:

- Identity and location
- Languages and interests
- Translation settings
- Safety settings
- Contact sharing settings
- Blocked users

## MVP-Only Scope (Visualized)

Build now:

- Auth
- Country-only-outside discovery
- Language preferences
- Explore + Rooms
- Conversation requests
- 1:1 chat + in-message translation
- Report/block
- Instagram mutual unlock

Do later:

- Video chat
- Stories
- Livestreaming
- Payments

## Technical View (Implementation Snapshot)

```text
Flutter mobile app
  -> Auth (Firebase Auth / Supabase Auth)
  -> Chat SDK (Stream / CometChat)
      -> webhook events
          -> Node.js/TypeScript backend
              -> Translation provider (DeepL/Google)
              -> Moderation rules + abuse filters
              -> Country eligibility checks
              -> Contact unlock workflow
  -> Database (Supabase Postgres / Firestore)
```

## Delivery Sequence

1. Auth + profile
2. Discovery rules
3. Explore + rooms
4. Real-time chat
5. Translation layer
6. Safety and moderation
7. Contact unlock
8. Notifications + analytics
9. QA + closed beta

## Outcome

This version keeps the original guide intent: anti-swipe, conversation-first, multilingual by default, and safer contact sharing.
