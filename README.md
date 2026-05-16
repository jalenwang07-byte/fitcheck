# FitCheck

AI-powered digital wardrobe and social outfit app built with React Native + Expo.

## Setup

### 1. Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the full contents of `supabase/schema.sql`
3. In the SQL Editor, also run the storage bucket creation commands (commented at the bottom of schema.sql)
4. Copy your Project URL and anon key from Settings → API

### 2. Environment

```bash
cp .env.example .env
# Fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
```

### 3. Install & run

```bash
npm install
npx expo start
```

Press `i` for iOS simulator or scan QR with Expo Go on your phone.

## AI Integration

All AI calls are currently stubbed in `services/ai/providers/placeholder.ts`.
Each method has a comment explaining which API to call and where to add keys.

To add a real provider:
1. Create `services/ai/providers/replicate.ts` implementing `IAIProvider`
2. Change `services/ai/index.ts` to export `new ReplicateProvider()`
3. Add `REPLICATE_API_KEY=` to `.env`

Recommended APIs:
| Feature | API |
|---|---|
| Background removal | [Remove.bg](https://remove.bg) or Replicate `cjwbw/rembg` |
| Virtual try-on | [Replicate IDM-VTON](https://replicate.com/cuuupid/idm-vton) or [Fashn.ai](https://fashn.ai) |
| Body estimation | MediaPipe Pose (via a backend service) |
| Garment segmentation | Replicate `nateraw/u2net-clothing-segmentation` |

## Project Structure

See `docs/superpowers/specs/2026-05-17-fitcheck-design.md` for full design spec.
