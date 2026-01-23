# Ballet Variation Judge - Frontend

React frontend for the Ballet Variation Judge system.

## Setup

1. Install dependencies:
```bash
cd client
npm install
```

2. Create `.env` file:
```
REACT_APP_API_URL=http://localhost:3000/api
```

3. Start development server:
```bash
npm start
```

The app will open at http://localhost:3001

## Features

- User authentication (login/register)
- Video upload with drag-and-drop
- Variation selection from library
- Real-time processing status
- Feedback report viewing with:
  - Overall score
  - Category scores
  - Strengths and growth areas
  - Timestamps for each feedback item
- PDF download
- Submission history
- Progress tracking

## Components

- `Login.tsx` - User login form
- `Register.tsx` - User registration form
- `Dashboard.tsx` - Main dashboard
- `VideoUpload.tsx` - Video upload interface with variation selection
- `ReportViewer.tsx` - Feedback report display with PDF download
- `SubmissionHistory.tsx` - Historical submissions list

## Context

- `AuthContext.tsx` - Authentication state management with JWT tokens

## Build

```bash
npm run build
```

Builds the app for production to the `build` folder.
