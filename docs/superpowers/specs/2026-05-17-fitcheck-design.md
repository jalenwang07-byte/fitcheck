# FitCheck — Design Spec
**Date:** 2026-05-17  
**Status:** Approved

---

## Overview

FitCheck is a mobile-first AI digital wardrobe and social outfit app for iPhone. Users build a personal avatar from their own photos, populate a digital closet with their real clothes, generate AI try-on composites to visualize outfits, and share looks with friends.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile framework | React Native + Expo SDK 51 |
| Navigation | Expo Router (file-based) |
| Gestures/animation | React Native Reanimated + Gesture Handler |
| Backend | Supabase (auth, Postgres, Storage, Realtime) |
| Client state | Zustand |
| AI layer | Modular `IAIProvider` interface with placeholder implementation |

---

## Folder Structure

```
fitcheck/
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── onboarding/
│   │       ├── photos.tsx       # Upload front/side/back photos
│   │       ├── body-info.tsx    # Height, weight, body type
│   │       └── processing.tsx   # Avatar generation progress
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx            # Home — avatar + current outfit
│   │   ├── closet.tsx           # Wardrobe grid
│   │   └── friends.tsx          # Friends feed
│   ├── outfit/[id].tsx          # Saved outfit detail
│   ├── saved-outfits.tsx        # All saved outfits list
│   ├── try-on.tsx               # Try-on flow
│   ├── add-garment.tsx          # Upload new clothing item
│   ├── friend/[id].tsx          # Friend profile
│   └── _layout.tsx
├── components/
│   ├── AvatarCanvas.tsx         # Renders avatar composite image
│   ├── GarmentCard.tsx          # Closet grid item
│   ├── OutfitCard.tsx           # Friends feed card with like/comment
│   ├── SwipeNavigator.tsx       # Horizontal swipe wrapper
│   └── ui/                      # Button, Input, Sheet, etc.
├── services/
│   ├── ai/
│   │   ├── index.ts             # Exports active provider (swap here)
│   │   ├── types.ts             # IAIProvider interface + BodyModel, GarmentModel
│   │   └── providers/
│   │       └── placeholder.ts   # All methods stubbed with API integration notes
│   └── supabase/
│       ├── client.ts            # Supabase client init
│       ├── wardrobe.ts          # Garment CRUD
│       ├── outfits.ts           # Outfit CRUD
│       └── friends.ts           # Friendship + feed queries
├── stores/
│   ├── userStore.ts             # Auth user + avatar state
│   ├── wardrobeStore.ts         # Garments list
│   ├── outfitStore.ts           # Current outfit + saved outfits
│   └── friendsStore.ts          # Friends list + feed
├── hooks/
│   ├── useAvatar.ts
│   ├── useWardrobe.ts
│   └── useTryOn.ts
├── constants/
│   ├── colors.ts                # Black/white luxury palette
│   └── typography.ts
├── supabase/
│   └── schema.sql
└── docs/
    └── superpowers/specs/
        └── 2026-05-17-fitcheck-design.md
```

---

## Navigation

Horizontal swipe with three panes, mirrored by bottom tabs:

```
← Closet  |  Home (Avatar)  |  Friends →
```

- **Home (center):** Avatar wearing current outfit. Tap a garment slot to open try-on.
- **Closet (left):** Grid of all garments, grouped by category. Tap + to add item.
- **Friends (right):** Vertical scroll feed. Each card shows friend's avatar + current outfit. Like/comment inline.

---

## Screens

| Screen | Route | Purpose |
|---|---|---|
| Login | `(auth)/login` | Email/password or magic link |
| Signup | `(auth)/signup` | Create account |
| Onboarding Photos | `(auth)/onboarding/photos` | Upload 2–4 body photos |
| Onboarding Body Info | `(auth)/onboarding/body-info` | Height, weight, optional body type |
| Onboarding Processing | `(auth)/onboarding/processing` | Avatar generation progress + preview |
| Home | `(tabs)/index` | Avatar canvas + current outfit controls |
| Closet | `(tabs)/closet` | Garment grid with category filter |
| Friends Feed | `(tabs)/friends` | Social feed with like/comment |
| Add Garment | `add-garment` | Upload front + back images, set category/size |
| Try-On | `try-on` | Select garments → generate → preview |
| Saved Outfits | `saved-outfits` | Browse all saved outfits |
| Outfit Detail | `outfit/[id]` | View saved outfit, items list, share |
| Friend Profile | `friend/[id]` | Friend's avatar, current outfit, saved looks |

---

## Onboarding Flow

1. **Photos step:** User uploads front view (required), side view (required), back view (optional), face close-up (optional). Multi-image picker with live previews.
2. **Body info step:** Height (cm/ft toggle), weight (kg/lb toggle), body type (optional: slim / athletic / average / curvy).
3. **Processing step:** Calls `aiProvider.removeBackground()` on each photo, then `aiProvider.estimateBodyProportions()`, then `aiProvider.generateAvatarComposite()`. Shows animated progress. On completion, displays avatar preview — user can retake or confirm.
4. Avatar saved to Supabase Storage (`avatars` bucket) and URL stored in `users.avatar_composite_url`. `users.onboarding_complete` set to `true`. Navigates to Home.

---

## Clothing Upload Flow

1. Tap **+** in Closet.
2. Upload front image (required) and back image (optional).
3. Set category, name, size.
4. App calls `aiProvider.removeBackground()` + `aiProvider.segmentGarment()`.
5. Processed garment saved to `garments` table + Storage.
6. Item appears in closet grid immediately (optimistic update).

---

## Try-On Flow

1. From Home or Closet, tap **Try On**.
2. Garment selection sheet: tap to toggle items across categories.
3. Tap **Generate** — calls `aiProvider.generateTryOn(avatarUri, selectedGarments)`.
4. Shows loading state with avatar silhouette animation.
5. Result displayed full-screen. Options: **Set as Current**, **Save Outfit**, **Share**, **Discard**.

---

## AI Service Layer

### Interface (`services/ai/types.ts`)

```ts
interface IAIProvider {
  removeBackground(imageUri: string): Promise<string>
  estimateBodyProportions(images: string[], height: number, weight: number): Promise<BodyModel>
  generateAvatarComposite(bodyModel: BodyModel, baseImageUri: string): Promise<string>
  segmentGarment(frontUri: string, backUri?: string): Promise<GarmentModel>
  generateTryOn(avatarUri: string, garments: GarmentModel[]): Promise<string>
}
```

### Swapping providers

```ts
// services/ai/index.ts
export const aiProvider: IAIProvider = new PlaceholderProvider()
// Replace with: new ReplicateProvider() or new FashnProvider()
```

### Production API recommendations (documented in placeholder comments)

| Function | Recommended API |
|---|---|
| Background removal | Remove.bg, Clipdrop, or Replicate `rembg` |
| Body estimation | MediaPipe Pose + custom measurement logic |
| Avatar composite | Stable Diffusion img2img or IDM-VTON |
| Garment segmentation | Replicate `u2net-cloth-seg` |
| Virtual try-on | Replicate IDM-VTON or Fashn.ai |

---

## Supabase Schema

### Tables

```sql
users (
  id uuid primary key references auth.users,
  username text unique not null,
  display_name text,
  avatar_url text,                   -- raw photo
  avatar_composite_url text,         -- AI-generated avatar
  height_cm numeric,
  weight_kg numeric,
  body_type text,
  onboarding_complete boolean default false,
  created_at timestamptz default now()
)

garments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  name text not null,
  category text not null,            -- top | bottom | shoes | jacket | accessory | jewelry
  front_image_url text not null,
  back_image_url text,
  processed_image_url text,          -- AI-segmented version
  size text,
  color_tags text[],
  created_at timestamptz default now()
)

outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  name text,
  try_on_image_url text not null,
  garment_ids uuid[] not null,
  is_current boolean default false,
  created_at timestamptz default now()
)

outfit_likes (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid references outfits(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  created_at timestamptz default now(),
  unique(outfit_id, user_id)
)

outfit_comments (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid references outfits(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
)

friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references users(id) on delete cascade,
  addressee_id uuid references users(id) on delete cascade,
  status text default 'pending',     -- pending | accepted | blocked
  created_at timestamptz default now(),
  unique(requester_id, addressee_id)
)
```

### Storage Buckets

| Bucket | Contents |
|---|---|
| `avatars` | Raw user photos + generated avatar composites |
| `garments` | Raw + AI-processed garment images |
| `outfits` | Generated try-on composite images |

### Row-Level Security

- Users read/write only their own rows on all tables.
- Accepted friends can read each other's current outfit + garments.
- `outfit_likes` and `outfit_comments` readable by friends; writable by authenticated users on friends' outfits.

---

## UI Design System

- **Palette:** Pure black `#000000`, pure white `#FFFFFF`, off-white `#F5F5F5`, accent gray `#888888`
- **Typography:** System font (SF Pro on iOS), bold headers, light body text
- **Cards:** Rounded corners (`border-radius: 20px`), subtle drop shadows
- **Buttons:** Full-width pill buttons, black fill / white text (primary); outline variant (secondary)
- **Navigation:** Bottom tab bar, minimal icons, no labels (icon-only)
- **Aesthetic:** Luxury/streetwear — think Nike SNKRS meets Depop meets BeReal

---

## Environment Variables

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
# Add AI provider keys here when replacing placeholder:
# REMOVE_BG_API_KEY=
# REPLICATE_API_KEY=
# FASHN_API_KEY=
```

---

## Out of Scope (v1)

- Push notifications
- DMs / messaging
- In-app purchases or premium tier
- Android-specific optimizations
- Actual 3D mesh rendering (architecture supports future upgrade via `IAIProvider`)
