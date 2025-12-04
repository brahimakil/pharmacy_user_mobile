# 📱 Pharmacy User Mobile App

React Native mobile app for users to find medicines at nearby pharmacies and chat with pharmacy owners.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Expo Go app on your phone (or iOS Simulator/Android Emulator)
- Backend running on `localhost:3000`

### Installation & Run
```bash
# Install dependencies (already done)
npm install

# Start Expo dev server
npx expo start

# Scan QR code with Expo Go app
# Or press 'i' for iOS Simulator, 'a' for Android
```

---

## 📂 Project Structure

```
pharmacy-user-app/
├── App.tsx                    - Root component with navigation
├── src/
│   ├── screens/              - 8 screens (Splash, Login, SignUp, Home, Map, AI, Chats, Profile)
│   ├── navigation/           - RootNavigator + BottomTabNavigator
│   ├── context/              - AuthContext (global user state)
│   ├── services/             - API calls (axios, authService)
│   ├── utils/                - Helpers (distance, workingHours, location)
│   ├── types/                - TypeScript interfaces
│   ├── constants/            - Config (API_URL, Firebase, storage keys)
│   └── components/           - (Empty, for future reusable components)
├── PROGRESS.md               - Detailed progress documentation
├── USER_APP_SPEC.md          - Full app specification (15 pages, 5 tabs)
└── MOBILE_APP_TODO.md        - Development roadmap (12 phases)
```

---

## 🎯 Features Implemented (Phase 1-3)

### ✅ Authentication
- Email-based sign up and login
- GPS location auto-detection on sign up
- AsyncStorage persistence (stays logged in)
- Logout functionality

### ✅ Navigation
- Bottom tabs: Home, Map, AI Assistant, Chats, Profile
- Stack navigation: Splash → Login → SignUp → Main
- Auto-navigation based on auth state

### ✅ Screens Created
1. **SplashScreen** - Logo with loading animation
2. **LoginScreen** - Email login with validation
3. **SignUpScreen** - Name + email + GPS location detection
4. **HomeScreen** - (Placeholder) Medicine search
5. **MapScreen** - (Placeholder) Google Maps with pharmacies
6. **AIAssistantScreen** - (Placeholder) Gemini AI chat
7. **ChatsScreen** - (Placeholder) Conversation list
8. **ProfileScreen** - User info + logout

### ✅ Core Services
- **AuthService** - Sign up, login, get user, update location
- **API Service** - Axios instance with interceptors
- **Location Utils** - GPS permission, current location, reverse geocoding
- **Distance Utils** - Haversine formula for pharmacy distance
- **Working Hours Utils** - Check if pharmacy is open

---

## 🔑 Key Technologies

- **React Native** - Mobile framework
- **Expo** - Development platform (SDK 54)
- **TypeScript** - Type safety
- **React Navigation** - Bottom tabs + Stack navigation
- **Axios** - HTTP client
- **Firebase/Firestore** - Real-time database (for chat)
- **Expo Location** - GPS services
- **React Native Maps** - Google Maps integration
- **AsyncStorage** - Local storage

---

## 📡 Backend Integration

### API Endpoints Used
- `POST /admin/users` - Create user (sign up)
- `GET /admin/users/search?q=email` - Find user by email (login)
- `GET /admin/users/:id` - Get user details
- `PATCH /admin/users/:id` - Update user location

### Firestore Collections (Future)
- `users` - User accounts
- `pharmacies` - Pharmacy locations
- `medicines` - Medicine catalog
- `pharmacy_medicines` - Junction table (which pharmacy has which medicine)
- `conversations` - Chat conversations
- `messages` - Chat messages

---

## 🎨 Design Tokens

```typescript
Colors:
  Primary: #10b981 (Emerald Green)
  Text Dark: #1f2937
  Text Medium: #6b7280
  Background: #fff
  Background Light: #f9fafb
  Border: #d1d5db, #e5e7eb
  Error: #ef4444
  Success: #059669

Typography:
  Header: 28px bold
  Title: 20px bold
  Body: 16px
  Small: 14px

Spacing:
  Container Padding: 24px
  Section Gap: 40-48px
  Element Gap: 8-20px

Border Radius:
  Button: 12px
  Input: 12px
  Card: 12px
```

---

## 🔄 App Flow

### First Time User
1. Splash → Login → Tap "Sign Up"
2. Enter name + email → GPS auto-detects location
3. Sign up → User created in backend → Main app (bottom tabs)
4. AsyncStorage saves user data

### Returning User
1. Splash → Loads user from AsyncStorage → Main app (bottom tabs)

---

## 🧪 Testing Checklist

### ✅ Authentication
- [x] Sign up with valid name + email
- [x] GPS location detection on sign up
- [x] Login with existing email
- [x] Error handling for invalid email
- [x] Error handling for banned user
- [x] Logout clears AsyncStorage
- [x] User persists after app restart

### ⏳ Pending (Next Phases)
- [ ] Medicine search functionality
- [ ] Pharmacy list with distance calculation
- [ ] Google Maps with pharmacy pins
- [ ] AI chat with Gemini
- [ ] Real-time chat with pharmacy owners

---

## 📝 Environment Variables

No `.env` file needed yet - all config is in `src/constants/config.ts`:

```typescript
API_URL: 'http://localhost:3000'
FIREBASE_CONFIG: { ... } // From backend .env
```

For production, you'll need to:
1. Update `API_URL` to your deployed backend URL
2. Use real Firebase config (not from backend .env)

---

## 🐛 Known Issues

1. **Lint warnings** in `BottomTabNavigator.tsx` - tabBarIcon components should be extracted (non-breaking)
2. **useMemo warning** in `AuthContext.tsx` - value prop optimization (non-breaking)
3. **Nested ternary** in `SignUpScreen.tsx` - readability suggestion (non-breaking)

All are React optimization suggestions, not compilation errors.

---

## 🚀 Next Steps (Phase 4-5)

1. **Implement Home Tab**
   - Medicine search bar
   - Firestore query for medicines
   - Pharmacy list with distance calculation
   - Pharmacy details screen

2. **Add Firestore Service**
   - Initialize Firebase app
   - Query `pharmacy_medicines` collection
   - Query `pharmacies` collection

3. **Distance & Sorting**
   - Calculate distance to user's location
   - Sort pharmacies by distance
   - Show "OPEN NOW" or "CLOSED" badges

---

## 📚 Documentation Files

- **PROGRESS.md** - Detailed implementation log (what's done, how it works)
- **USER_APP_SPEC.md** - Full app specification (15 pages, 5 tabs, features)
- **MOBILE_APP_TODO.md** - Development roadmap (12 phases, database schema, API endpoints)
- **README.md** - This file

---

## 💡 Tips

### Testing on Real Device
1. Install Expo Go from App Store / Play Store
2. Make sure phone and computer are on same WiFi
3. Scan QR code from terminal
4. Shake device to open developer menu

### Testing on Simulator
```bash
# iOS Simulator (macOS only)
npx expo start
# Press 'i' in terminal

# Android Emulator
npx expo start
# Press 'a' in terminal
```

### Debugging
- Shake device → "Debug Remote JS"
- Or use React Native Debugger
- Console logs appear in terminal

---

**Built with ❤️ using React Native + Expo**
