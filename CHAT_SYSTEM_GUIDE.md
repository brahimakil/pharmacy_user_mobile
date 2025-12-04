# Pharmacy Chat System - Implementation Guide

## Overview
The pharmacy chat system allows real-time two-way communication between mobile app users and pharmacy owners. The backend infrastructure was already complete, so only the mobile UI needed to be implemented.

## Architecture

### Backend (Pre-existing)
- **Location**: `nestProject/src/chat/`
- **Framework**: NestJS with Firebase Firestore
- **Storage**: Firebase Storage for images (5MB limit)
- **Real-time**: Firestore `onSnapshot` listeners

### Mobile App (Newly Implemented)
- **Location**: `pharmacy-user-app/src/screens/`
- **Framework**: React Native with TypeScript
- **Navigation**: React Navigation (Stack Navigator)

## Key Components

### 1. ChatsScreen.tsx
**Purpose**: Displays list of all conversations with pharmacies

**Features**:
- Real-time conversation updates via Firestore listener
- Fetches pharmacy names for display
- Shows unread message counts
- Last message preview (text/image indicator)
- Pull-to-refresh support
- Sorts conversations by most recent

**Navigation**: Tapping a conversation navigates to `ChatScreen`

### 2. ChatScreen.tsx
**Purpose**: Individual chat conversation with a specific pharmacy

**Features**:
- Real-time message updates via Firestore listener
- Send text messages
- Send images (via expo-image-picker)
- Image upload with loading indicator
- Auto-scroll to latest message
- Mark messages as read when viewing
- KeyboardAvoidingView (offset=100 for Android, 90 for iOS)

**Key Implementation**:
```typescript
// KeyboardAvoidingView prevents keyboard from covering input
<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 100}
>
```

### 3. pharmacyChatService.ts
**Purpose**: API wrapper and Firestore instance export

**Functions**:
- `getOrCreateConversation()` - Creates conversation between user & pharmacy
- `getUserConversations()` - Gets all user's conversations
- `sendMessage()` - Sends text/image message
- `getMessages()` - Gets paginated messages
- `uploadChatImage()` - Uploads image via FormData
- `markMessagesAsRead()` - Updates read status

**Exports**:
- `db` - Firestore instance for real-time listeners
- `Conversation` interface
- `Message` interface

## Data Models

### Conversation
```typescript
{
  id: string
  userId: string
  pharmacyOwnerId: string
  pharmacyId: string
  pharmacyName?: string // Populated from pharmacy data
  lastMessage: string
  lastMessageType: 'text' | 'image' | 'text-image'
  lastMessageAt: Timestamp
  lastMessageSenderId: string
  lastMessageSenderType: 'user' | 'pharmacy-owner'
  unreadCountUser: number
  unreadCountPharmacyOwner: number
  status: 'active' | 'archived'
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Message
```typescript
{
  id: string
  conversationId: string
  senderId: string
  senderType: 'user' | 'pharmacy-owner'
  senderName: string
  content: string
  imageUrl?: string
  type: 'text' | 'image' | 'text-image'
  status: 'sent' | 'delivered' | 'read'
  deliveredAt?: Timestamp
  readAt?: Timestamp
  createdAt: Timestamp
}
```

## API Endpoints (Backend)

### Conversations
- `POST /chat/conversations` - Create/get conversation
- `GET /chat/conversations/user/:userId` - Get user's conversations
- `GET /chat/conversations/pharmacy-owner/:pharmacyOwnerId` - Get owner's conversations

### Messages
- `POST /chat/messages` - Send message
- `GET /chat/conversations/:id/messages` - Get paginated messages
- `PATCH /chat/messages/mark-read` - Mark messages as read

### Media
- `POST /chat/upload-image` - Upload chat image (max 5MB)

## User Flow

1. **Starting a Chat**:
   - User views pharmacy details on `PharmacyDetailsScreen`
   - Taps "Start Chat with Pharmacy" button
   - App calls `getOrCreateConversation()`
   - Navigates to `ChatScreen` with conversation details

2. **Viewing Conversations**:
   - User taps "Chats" tab in bottom navigation
   - `ChatsScreen` loads with real-time listener
   - Shows all active conversations sorted by recent
   - Displays unread badges

3. **Sending Messages**:
   - User types message or selects image
   - Taps send button
   - Image uploaded via `uploadChatImage()` if present
   - Message sent via `sendMessage()`
   - Real-time update shows message immediately

4. **Receiving Messages**:
   - Pharmacy owner sends message from dashboard
   - Firestore listener triggers update
   - Message appears in `ChatScreen` instantly
   - Conversation moves to top of `ChatsScreen` list
   - Unread count incremented

## Firestore Queries

### ChatsScreen Listener
```typescript
query(
  collection(db, 'conversations'),
  where('userId', '==', user.userId),
  where('status', '==', 'active')
)
```

### ChatScreen Listener
```typescript
query(
  collection(db, 'messages'),
  where('conversationId', '==', conversationId),
  orderBy('createdAt', 'desc'),
  limit(100)
)
```

## Navigation Setup

Updated `RootNavigator.tsx`:
```typescript
<Stack.Screen name="Chat" component={ChatScreen} />
```

Chat button added to `PharmacyDetailsScreen.tsx`:
```typescript
const handleStartChat = async () => {
  const conversation = await getOrCreateConversation(
    user.userId,
    pharmacy.pharmacyOwnerId,
    pharmacyId
  );
  navigation.navigate('Chat', {
    conversationId: conversation.id,
    pharmacyId,
    pharmacyName: pharmacy.title,
    pharmacyOwnerId: pharmacy.pharmacyOwnerId
  });
};
```

## Keyboard Handling

**Critical Implementation**: User emphasized keyboard UX multiple times

```typescript
// Outer container
<View style={{flex: 1}}>
  {/* Inner keyboard avoiding view */}
  <KeyboardAvoidingView
    style={{flex: 1}}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 100}
  >
    <FlatList ... />
    <View style={inputContainer}>
      <TextInput ... />
    </View>
  </KeyboardAvoidingView>
</View>
```

**Key Points**:
- Android: `behavior='height'` with offset 100
- iOS: `behavior='padding'` with offset 90
- Ensures input stays above keyboard
- Tested pattern from `AssistantScreen.tsx`

## Dependencies

Required packages (already installed):
- `@react-navigation/native`
- `@react-navigation/native-stack`
- `expo-image-picker`
- `firebase` (Firestore, Storage)

## Testing Checklist

- [ ] Create conversation from pharmacy details
- [ ] Send text message
- [ ] Send image message
- [ ] Receive messages from pharmacy owner
- [ ] Unread count updates correctly
- [ ] Conversation list sorts by recent
- [ ] Keyboard doesn't cover input (Android & iOS)
- [ ] Mark as read when viewing conversation
- [ ] Images upload successfully (<5MB)
- [ ] Real-time updates work instantly

## Related Files

**Mobile App**:
- `src/screens/ChatsScreen.tsx` - Conversation list
- `src/screens/ChatScreen.tsx` - Individual chat
- `src/screens/PharmacyDetailsScreen.tsx` - Chat button integration
- `src/services/pharmacyChatService.ts` - API & Firestore service
- `src/navigation/RootNavigator.tsx` - Navigation setup

**Backend**:
- `nestProject/src/chat/chat.service.ts` - Chat business logic
- `nestProject/src/chat/chat.controller.ts` - REST endpoints
- `nestProject/README_CHAT_IMPLEMENTATION.md` - Backend documentation

**Pharmacy Dashboard**:
- `pharmacy-owners/src/pages/Chat.jsx` - Owner chat interface
- `pharmacy-owners/src/services/chatService.js` - Owner API service

## Notes

1. **Pre-existing Infrastructure**: Complete backend and pharmacy dashboard were already implemented. Only mobile UI was needed.

2. **Real-time Updates**: Uses Firestore `onSnapshot` listeners instead of polling for instant message delivery.

3. **Image Handling**: Images uploaded to Firebase Storage, URLs stored in messages. 5MB limit enforced by backend.

4. **Conversation Uniqueness**: Backend ensures only one conversation exists between user and pharmacy (enforced by getOrCreateConversation).

5. **Keyboard UX**: User specifically requested proper keyboard handling after experiencing issues in AI assistant implementation.

6. **Read Receipts**: Messages marked as read when user views conversation, updates unread count automatically.

7. **Message Types**: System supports text-only, image-only, or text+image messages.
