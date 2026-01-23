# Testing Instructions

## Current Status
✅ Backend running on http://localhost:3001
✅ Frontend running on http://localhost:3000
✅ Registration now returns JWT token
✅ Login working correctly
✅ Success message added to registration

## Fixed Issues

### 1. Registration Token Issue
**Problem**: Registration endpoint wasn't returning a JWT token, causing frontend to fail storing auth state.

**Solution**: 
- Updated `registerUser()` in `src/services/authService.ts` to return `AuthToken` (with token and user) instead of just `UserResponse`
- Updated registration endpoint in `src/api/authRoutes.ts` to return token in response
- Now registration returns: `{ success: true, token: "...", user: {...} }`

### 2. Login Failure
**Problem**: Login was failing with "Invalid credentials" for users registered with old code.

**Solution**:
- Old test@example.com user was created before token generation was added
- Deleted old test user from database
- New registrations now work correctly with login

### 3. User Interface Mismatch
**Problem**: Frontend User interface had `userId` but backend returns `id`.

**Solution**:
- Changed User interface in `client/src/contexts/AuthContext.tsx` from `userId` to `id`
- Updated `client/src/components/SubmissionHistory.tsx` to use `user?.id` instead of `user?.userId`

### 4. No Success Message After Registration
**Problem**: Users didn't see confirmation after successful registration.

**Solution**:
- Added `success` state to Register component
- Display green success message: "✓ Registration successful! Redirecting to dashboard..."
- Added 1.5 second delay before redirect so users can see the confirmation
- Button shows "Success!" during redirect

## Testing Steps

### Test Registration
1. Open http://localhost:3000
2. Click "Register"
3. Enter email: `demo@example.com`
4. Enter password: `password123` (minimum 8 characters)
5. Confirm password: `password123`
6. Click "Register"
7. **Expected**: Green success message appears, then redirects to dashboard after 1.5 seconds

### Test Login
1. Open http://localhost:3000
2. Click "Login"
3. Enter email: `demo@example.com`
4. Enter password: `password123`
5. Click "Login"
6. **Expected**: Successfully logs in and redirects to dashboard

### Test Logout
1. From dashboard, click "Logout" button
2. **Expected**: Redirects to home page

### Test Protected Routes
1. Try to access http://localhost:3000/dashboard without logging in
2. **Expected**: Redirects to login page

## API Endpoints Working

### Registration
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Response**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "3ea9c128-cbaf-44a1-bc40-8c5079d1d252",
    "email": "test@example.com",
    "createdAt": "2026-01-23T05:16:43.771Z",
    "updatedAt": "2026-01-23T05:16:43.771Z"
  }
}
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Response**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "3ea9c128-cbaf-44a1-bc40-8c5079d1d252",
    "email": "test@example.com",
    "createdAt": "2026-01-23T05:16:43.771Z",
    "updatedAt": "2026-01-23T05:16:43.771Z"
  }
}
```

## Next Steps
1. Test the complete registration and login flow in the browser
2. Test video upload functionality
3. Test submission history
4. Test report viewing

## Notes
- Backend uses simplified video analysis (no TensorFlow/MediaPipe) for demo purposes
- JWT tokens expire after 24 hours
- Passwords are hashed with bcrypt (cost factor 12)
- All user emails are stored in lowercase
