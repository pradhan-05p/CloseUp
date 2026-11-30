<div align="center">

# CloseUp

### Connect. Communicate. Stay Close.

A full-stack, browser-based video conferencing platform for real-time conversations, virtual meetings and screen-sharing sessions.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20CloseUp-2563EB?style=for-the-badge&logo=cloudflare&logoColor=white)](https://closeupv1.pradhanprateek2007.workers.dev/)
[![GitHub](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/pradhan-05p/CloseUp)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io)
![WebRTC](https://img.shields.io/badge/WebRTC-Peer%20to%20Peer-333333?logo=webrtc)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-007FFF?logo=mui&logoColor=white)

**Live application:** [CloseUp](https://closeupv1.pradhanprateek2007.workers.dev/) · **Backend:** [Health endpoint](https://closeup-backend-ae0p.onrender.com/home)

</div>

---

## Table of contents

- [About the project](#about-the-project)
- [Features](#features)
- [Application walkthrough](#application-walkthrough)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [How real-time communication works](#how-real-time-communication-works)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [API documentation](#api-documentation)
- [Socket.IO event reference](#socketio-event-reference)
- [Database design](#database-design)
- [Deployment](#deployment)
- [Testing and troubleshooting](#testing-and-troubleshooting)
- [Current scope](#current-scope)
- [Author](#author)

## About the project

**CloseUp** is a web-based video conferencing application that brings meeting creation, video and audio calling, screen sharing and instant messaging into a single browser interface. Users can create an account, generate a meeting invitation, join a call using a meeting code or link, and revisit their recorded meeting activity.

The project addresses the need for convenient remote communication without requiring participants to download a dedicated desktop application. A meeting invitation can be shared as a URL, copied as a short code or scanned as a QR code. Guests can open a shared meeting directly and choose a display name before connecting.

CloseUp combines a React frontend, a Node.js/Express backend, Socket.IO for real-time event exchange, WebRTC for browser-to-browser media communication, and MongoDB for account and meeting-history persistence. It demonstrates how conventional HTTP APIs and event-driven communication can coexist in a full-stack application.

### Project objectives

- Provide a simple workflow for creating, sharing and joining virtual meetings.
- Enable real-time multiparty audio and video using browser media APIs and WebRTC.
- Support screen presentations and text conversations within an active call.
- Maintain user accounts and meeting activity across browser sessions.
- Deliver a consistent web interface and separate frontend/backend deployments.

### Use cases

| Use case | How CloseUp supports it |
| --- | --- |
| Personal video calls | Open a meeting link and connect with friends or family. |
| Student collaboration | Discuss assignments, share a screen and exchange messages. |
| Remote team discussions | Invite colleagues through meeting links and short codes. |
| Project demonstrations | Present a browser tab, application window or screen using browser-supported capture. |
| Recurring conversations | Revisit previously used meeting codes through meeting history. |

## Features

### Account registration and authentication

- Sign-up and sign-in forms with full name, username and password fields where appropriate.
- Required-field validation, duplicate username detection and user-facing error messages.
- Password hashing using bcrypt before database storage.
- Login creates a random 40-character hexadecimal authentication token using Node.js `crypto.randomBytes(20)`.
- Client-side token storage and a `withAuth` higher-order component for the home dashboard.
- Logout removes the locally stored token and returns the user to the authentication page.

### Meeting creation and invitations

- Generate a ten-letter random meeting identifier using the browser's Web Crypto API, formatted as `abc-defg-hij`.
- Create a shareable URL automatically using the current frontend origin.
- Display the invitation inside a Material UI dialog before starting a meeting.
- Generate a styled SVG QR code using `qr-code-styling`, with rounded dots, a blue-to-cyan gradient and high error correction.
- Copy the meeting code or full link using the Clipboard API.
- Share using the native Web Share API when available, with clipboard fallback.
- Start a generated meeting or join an existing code directly from the dashboard.

> Example invitation format: `https://your-frontend.example/meet/abc-defg-hij`. This is an illustrative URL, not a live meeting invitation.

### Pre-join lobby

The meeting page provides a setup screen before establishing the Socket.IO connection. Participants can:

- Enter a non-empty display name for the meeting.
- Preview their local camera stream.
- Enable or disable available camera and microphone tracks.
- Connect using the **Let's Connect** action.

Camera and microphone permissions are requested separately. The video request prefers 1280 × 720 resolution, a 16:9 aspect ratio and 30 FPS; actual capture settings depend on the device and browser. Audio capture requests echo cancellation and noise suppression.

### Real-time video and audio

- Multi-participant communication through `RTCPeerConnection` instances.
- SDP offer/answer exchange and ICE candidate signaling through Socket.IO.
- STUN-assisted discovery of potential network paths.
- Remote media streams rendered in browser video elements.
- Dynamic participant grid based on the number of remote streams, including a dedicated solo view and mobile grid settings.
- Mirrored local camera preview, muted local playback to avoid feedback, and camera/microphone toggles during calls.
- Participant departure notifications and peer connection cleanup.
- End-call control that returns the user to the home route.

### Screen sharing

Participants can present browser-supported screen content without leaving the meeting. The application uses `navigator.mediaDevices.getDisplayMedia()` to capture video, retains microphone audio from the camera stream and replaces existing outgoing media tracks with `RTCRtpSender.replaceTrack()`.

While a screen is shared, the interface switches to a dedicated presentation layout with the shared screen as the main stage and other participant videos in a strip. When sharing stops, CloseUp restores the camera stream and the regular video grid. The browser's native stop-sharing action is also handled. Client-side presenter state discourages overlapping screen shares.

### Live chat

- In-meeting messaging over Socket.IO alongside audio/video communication.
- Sender display names and chronological message rendering.
- Toggleable side chat panel with a message input and send button.
- Message-count badge for incoming messages; clicking the chat control resets the counter.
- Replay of existing in-memory room messages when a participant joins.

Chat messages are maintained in backend process memory, rather than saved as permanent MongoDB conversations.

### Meeting history

- Records meeting codes used through the signed-in dashboard's create/join actions.
- Associates records with the authenticated user's username.
- Retrieves history from MongoDB in reverse chronological order.
- Shows meeting code and date/time in individual cards, with loading, empty and error states.
- Provides a **Rejoin Meeting** button and a **Back to Home** action.

Meeting history is an activity record, not a recording or transcript of a call. Guest link visits and direct history rejoin actions do not necessarily create additional activity records.

## Application walkthrough

| Page | Route | Purpose |
| --- | --- | --- |
| Landing page | `/` | Brand introduction, hero illustration and Get Started link. |
| Authentication | `/auth` | Switch between account registration and login. |
| Home dashboard | `/home` | Join a meeting, generate an invitation, open history or log out. |
| Meeting lobby | `/meet/:url` | Choose a display name, preview the camera and configure media controls. |
| Active meeting | `/meet/:url` | Communicate using video, microphone, screen share and chat. |
| Meeting history | `/history` | View recorded meeting activity and rejoin a meeting. |

```mermaid
flowchart TD
    A[Landing page] --> B[Sign up or sign in]
    B --> C[Home dashboard]
    C --> D[Create meeting]
    C --> E[Enter meeting code]
    D --> F[Share code, link or QR]
    F --> G[Pre-join lobby]
    E --> G
    H[Open shared invitation] --> G
    G --> I[Active meeting]
    I --> J[Audio, video, chat and screen sharing]
    J --> K[End call]
    K --> C
    C --> L[Meeting history]
    L --> G
```

## Technology stack

| Layer | Technology | Role in the project |
| --- | --- | --- |
| Frontend | React 19 | Component-based UI, state and effects |
| Build tooling | Vite 8 | Development server and production asset builds |
| Routing | React Router 7 | SPA page navigation and dynamic meeting routes |
| UI | Material UI, Emotion, CSS Modules | Forms, dialogs, icons, badges, cards and layout |
| API client | Axios | Authentication and meeting-history requests |
| Real-time communication | Socket.IO 4 | Participant events, signaling and chat |
| Media transport | WebRTC | Peer connections and audio/video tracks |
| Media capture | MediaDevices API | Camera, microphone and screen capture |
| Invitation generation | Web Crypto, QR Code Styling | Meeting identifiers and QR invitations |
| Server | Node.js, Express 5 | HTTP APIs and shared signaling server |
| Database | MongoDB, Mongoose 9 | User and meeting activity persistence |
| Authentication | bcrypt, Node.js crypto | Password hashing and opaque tokens |
| Configuration | dotenv, CORS | Environment variables and cross-origin requests |
| Deployment | Cloudflare Workers, Render | Frontend static assets and backend service |

## System architecture

CloseUp uses two complementary communication paths: REST requests for persistent account/activity data and real-time signaling for meetings. The media path is managed by WebRTC separately from the application's HTTP and Socket.IO traffic.

```mermaid
flowchart LR
    subgraph Clients[Browser clients]
        A[Participant A / React]
        B[Participant B / React]
    end
    subgraph Backend[Node.js backend]
        API[Express REST API]
        SIG[Socket.IO signaling and chat]
    end
    A <-->|WebRTC audio and video| B
    A <-->|HTTP requests| API
    B <-->|HTTP requests| API
    A <-->|Socket events| SIG
    B <-->|Socket events| SIG
    API <-->|Mongoose| DB[(MongoDB)]
    SIG --- MEM[In-memory room and chat state]
    A -.-> STUN[STUN service]
    B -.-> STUN
```

### Frontend responsibilities

The React application contains the landing page, authentication page, dashboard, history view and meeting interface. `AuthProvider` exposes shared API methods through React Context. The meeting component manages local media, remote streams, peer connections, chat messages and screen-sharing state using React hooks and browser APIs.

### Backend responsibilities

Express exposes account registration, login and meeting-history APIs. The HTTP server created in `app.js` also hosts Socket.IO. The signaling controller tracks connected participants by meeting URL, relays SDP and ICE messages to destination sockets, broadcasts room chat and notifies participants about departures.

### Media responsibilities

Each browser creates WebRTC peer connections and attaches local media tracks. The Node.js application server coordinates connection setup but does not process or store audio/video frames. The current design is peer-to-peer full mesh: each participant connects to every other participant in the meeting. Direct connectivity depends on the networks involved.

### Data responsibilities

MongoDB stores user documents and meeting activity documents through Mongoose. Active room membership, chat messages and connection timestamps live in backend memory. Local media streams are browser-side objects and are not written into the database.

## How real-time communication works

### 1. Establishing a video call

```mermaid
sequenceDiagram
    participant A as New participant
    participant S as Socket.IO server
    participant B as Existing participant
    A->>S: Connect and join-call(meeting URL)
    S-->>A: user-joined(id, participant IDs)
    S-->>B: user-joined(id, participant IDs)
    Note over A,B: Create peer connections and add local tracks
    A->>S: signal(B, SDP offer)
    S->>B: signal(A, SDP offer)
    B->>S: signal(A, SDP answer)
    S->>A: signal(B, SDP answer)
    A<<->>S: ICE candidate signaling
    B<<->>S: ICE candidate signaling
    A<<->>B: WebRTC audio and video
```

The newcomer initiates offers to existing participants. Existing browsers create the corresponding connections and answer incoming offers. ICE candidates are relayed as they become available. Once a connection is established, the `ontrack` handler supplies incoming media to the video grid.

### 2. Camera and microphone controls

The application requests media via `getUserMedia()`, combines available audio and video tracks into a `MediaStream`, and adds them to the peer connections. Toggling a camera or microphone changes the associated track's `enabled` property and updates the corresponding control icon.

### 3. Screen-sharing lifecycle

```mermaid
flowchart TD
    A[Camera and microphone stream] --> B[Select screen to share]
    B --> C[Capture display video]
    C --> D[Combine screen track with microphone tracks]
    D --> E[Replace outgoing peer tracks]
    E --> F[Notify peers of screen-sharing state]
    F --> G[Render presentation layout]
    G --> H[Stop sharing or browser ends capture]
    H --> I[Stop display tracks and restore camera stream]
    I --> J[Return to participant grid]
```

The screen capture requests video only; system or shared-tab audio is not captured by this implementation. The user's microphone can continue to provide audio.

### 4. Chat message flow

1. The sender enters a text message and emits `chat-message` with their display name.
2. The backend identifies the meeting associated with the sender's socket ID.
3. The message is appended to the room's in-memory message list.
4. The backend sends it to connected participants, including the sender, with the sender's socket ID.
5. React updates the displayed message list; incoming messages increase the message counter.

### 5. Leaving a meeting

When the meeting component unmounts, it disconnects the Socket.IO client, closes peer connections, stops local media tracks and clears its stream references. The backend handles disconnection, broadcasts `User-left`, removes the socket from the participant list and deletes the connection-list entry when the room becomes empty.

## Project structure

```text
CloseUp/
├── Backend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── app.js
│       ├── controllers/
│       │   ├── socketManager.js
│       │   └── user.controller.js
│       ├── models/
│       │   ├── meeting.model.js
│       │   └── user.model.js
│       └── routes/
│           └── users.route.js
├── Frontend/
│   ├── public/                     # Images and static assets
│   ├── src/
│   │   ├── assets/
│   │   ├── contexts/
│   │   │   └── authContext.jsx
│   │   ├── pages/
│   │   │   ├── landing.jsx
│   │   │   ├── authentication.jsx
│   │   │   ├── home.jsx
│   │   │   ├── history.jsx
│   │   │   └── videomeet.jsx
│   │   ├── styles/                  # Page and chat CSS modules
│   │   ├── utils/
│   │   │   └── withAuth.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── environment.js
│   │   ├── App.css
│   │   ├── index.css
│   │   └── landing.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── wrangler.jsonc
└── README.md
```

### Key source modules

| File | Responsibility |
| --- | --- |
| `Frontend/src/App.jsx` | Routes and shared authentication provider |
| `Frontend/src/contexts/authContext.jsx` | Axios client, register/login and activity functions |
| `Frontend/src/utils/withAuth.jsx` | Redirects dashboard visitors without a locally stored token |
| `Frontend/src/pages/home.jsx` | Meeting codes, QR generation, invitations and dashboard actions |
| `Frontend/src/pages/videomeet.jsx` | Media capture, peer negotiation, call controls, screen sharing and chat |
| `Frontend/src/pages/history.jsx` | Activity fetching, state handling and rejoining |
| `Frontend/src/environment.js` | Backend base URL selection |
| `Backend/src/app.js` | Express configuration, MongoDB connection and HTTP server startup |
| `Backend/src/controllers/socketManager.js` | Real-time events, meeting membership and message delivery |
| `Backend/src/controllers/user.controller.js` | Registration, login, and history operations |
| `Backend/src/models/user.model.js` | User schema |
| `Backend/src/models/meeting.model.js` | Meeting activity schema |
| `Backend/src/routes/users.route.js` | Maps HTTP routes to controllers |

## Getting started

### Prerequisites

- Node.js 22.19 or a compatible newer release, and npm.
- MongoDB locally or a MongoDB Atlas connection URI.
- A WebRTC-compatible browser with a camera and microphone for media testing.
- Git, and two terminal windows for the frontend and backend.

### 1. Clone the repository

```bash
git clone https://github.com/pradhan-05p/CloseUp.git
cd CloseUp
```

### 2. Start the backend

```bash
cd Backend
npm ci
```

Create `Backend/.env` with your own configuration:

```dotenv
MONGO_URL=mongodb://127.0.0.1:27017/closeup
PORT=8000
```

For MongoDB Atlas, replace the local URI with your own Atlas connection string. Do not commit this file or actual credentials.

```bash
npm start
```

For local development with file watching, use `npm run dev`. Once MongoDB is connected, the server listens on the configured port. Verify it at `http://localhost:8000/home`:

```json
{"hello":"World"}
```

### 3. Start the frontend

In a separate terminal, from the repository root:

```bash
cd Frontend
npm ci
```

For local development, set `Frontend/src/environment.js` to:

```javascript
const server = "http://localhost:8000";
export default server;
```

The supplied source defaults to the deployed backend; its inactive local URL uses port 5173. Use port 8000 to match the local backend, unless you explicitly configure another port. Do not add a trailing slash to the base URL.

```bash
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). Register an account, create a meeting, and open its invitation in a separate browser session.

For another physical device, use a reachable frontend/backend address. `localhost` refers to that device itself, and camera/microphone access generally requires a secure origin (HTTPS or localhost).

### 4. Available commands

| Directory | Command | Purpose |
| --- | --- | --- |
| Backend | `npm start` | Start the Node.js server |
| Backend | `npm run dev` | Start the server with Nodemon |
| Frontend | `npm run dev` | Start Vite development server |
| Frontend | `npm run build` | Generate the production `dist` directory |
| Frontend | `npm run preview` | Preview the production build locally |
| Frontend | `npm run lint` | Run configured Oxlint checks |

## API documentation

Base path: `/api/v1/users` on the backend service. JSON examples use fictional accounts and placeholder tokens.

| Method | Path (relative to base) | Purpose | Success |
| --- | --- | --- | --- |
| POST | `/register` | Create an account | 201 |
| POST | `/login` | Authenticate and receive a token | 200 |
| POST | `/add_to_activity` | Record a meeting code | 201 |
| GET | `/get_all_activity` | Retrieve user meeting history | 200 |

A separate `GET /home` endpoint returns a basic server response and is not under the API prefix.

### Register a user

`POST /api/v1/users/register`

Request:

```json
{"name":"Demo User","username":"demo_user","password":"example-password"}
```

Success response (`201 Created`):

```json
{"message":"User Registered"}
```

Missing or invalid fields return `400`; an existing username returns `409`.

### Log in

`POST /api/v1/users/login`

```json
{"username":"demo_user","password":"example-password"}
```

Success response (`200 OK`):

```json
{"token":"<generated-authentication-token>"}
```

Invalid credentials return `401`, and missing or invalid fields return `400`. The password is checked with bcrypt, and the newly generated token is saved in the matching user document.

### Record meeting activity

`POST /api/v1/users/add_to_activity`

```json
{"token":"<authentication-token>","meetingCode":"abc-defg-hij"}
```

Success response (`201 Created`):

```json
{"message":"Added Code to History"}
```

The server resolves the token to a user and stores the trimmed meeting code with their username. A missing token returns `401`, invalid meeting code returns `400`, and an unrecognized token returns `404` in this endpoint.

### Retrieve meeting history

`GET /api/v1/users/get_all_activity?token=<authentication-token>`

Illustrative success response (`200 OK`):

```json
{
  "meetings": [
    {
      "_id": "<mongodb-object-id>",
      "user_id": "demo_user",
      "meetingCode": "abc-defg-hij",
      "date": "2026-11-28T12:00:00.000Z",
      "__v": 0
    }
  ]
}
```

The endpoint validates the token, finds records by username and sorts them by date descending. Missing or invalid tokens return `401`. Unexpected database/server errors in the user API return `500`.

## Socket.IO event reference

Event names are case-sensitive. The application uses the full meeting URL as the room key in this version.

| Event | Direction | Arguments | Description |
| --- | --- | --- | --- |
| `join-call` | Client → Server | `path` | Register the socket in the meeting identified by its URL. |
| `user-joined` | Server → Client | `id, clients` | Notify participants about a join and provide the current socket ID list. |
| `signal` | Client → Server | `toId, message` | Relay serialized WebRTC or screen-sharing signaling to a destination. |
| `signal` | Server → Client | `fromId, message` | Deliver the signaling payload with its source socket ID. |
| `chat-message` | Client → Server | `data, sender` | Send text and display name. |
| `chat-message` | Server → Client | `data, sender, socketIdSender` | Deliver a room message or replay previous messages. |
| `User-left` | Server → Client | `id` | Notify the remaining clients that a socket disconnected. |

The `signal` event carries JSON strings representing SDP, ICE candidates or the screen-sharing status. Example status payload:

```json
{"screenSharing":true}
```

These signaling messages coordinate browser behavior; they do not contain the actual video stream.

## Database design

```mermaid
erDiagram
    USER ||--o{ MEETING : "username matches user_id"
    USER {
        ObjectId _id
        String name
        String username
        String password
        String token
    }
    MEETING {
        ObjectId _id
        String user_id
        String meetingCode
        Date date
    }
```

The relationship is an application-level username association, not an enforced foreign key or Mongoose `ObjectId` reference.

### User model

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | MongoDB document identifier |
| `name` | String | Required full name |
| `username` | String | Required unique account username |
| `password` | String | Required bcrypt password hash |
| `token` | String | Optional current opaque login token |

### Meeting model

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | MongoDB document identifier |
| `user_id` | String | Username associated with the activity record |
| `meetingCode` | String | Required code used to access the meeting |
| `date` | Date | Required timestamp; defaults to `Date.now` |

A meeting document describes an account's activity, not a server-owned meeting session, participant roster or media recording.

### In-memory meeting state

The signaling controller maintains three objects:

| Object | Purpose |
| --- | --- |
| `connections` | Meeting URL → array of connected socket IDs |
| `messages` | Meeting URL → array of chat messages |
| `timeOnLine` | Socket ID → connection timestamp |

## Deployment

The project is configured with separate deployments for the frontend and backend.

```mermaid
flowchart LR
    U[Browser] --> CF[Cloudflare Workers / static SPA]
    U <-->|HTTPS API and Socket.IO| R[Render / Node.js backend]
    R <-->|Mongoose| M[(MongoDB)]
    U <-->|WebRTC media| P[Other participant]
```

### Backend — Render

1. Create a Node.js web service connected to the repository.
2. Set the root directory to `Backend`.
3. Set the build command to `npm ci` and start command to `npm start`.
4. Configure `MONGO_URL` as a private environment variable.
5. Use the platform-provided `PORT`; the application already reads it.
6. Check the `/home` endpoint after deploying.

Configured backend URL: `https://closeup-backend-ae0p.onrender.com`

### Frontend — Cloudflare Workers

1. Set `Frontend/src/environment.js` to the deployed backend URL (no trailing slash).
2. Build from the frontend directory using `npm ci` and `npm run build`.
3. Deploy the generated `dist` assets using the existing `wrangler.jsonc` configuration.
4. For CLI deployment, authenticate to Cloudflare and run `npx wrangler deploy` from `Frontend`.

The Wrangler configuration declares `./dist` as the assets directory and sets `not_found_handling` to `single-page-application`, allowing shared URLs like `/meet/:url` to load through client-side routing.

Configured frontend URL: `https://closeupv1.pradhanprateek2007.workers.dev/`

The links and settings above reflect the supplied project configuration; live availability may depend on the hosting services.

## Testing and troubleshooting

### Manual verification checklist

- [ ] Register a new account and log in with the correct credentials.
- [ ] Verify duplicate usernames and invalid credentials produce errors.
- [ ] Generate a new code and confirm the QR/link opens the same meeting.
- [ ] Join from two separate browser sessions using the same exact meeting URL.
- [ ] Verify local preview, remote video, microphone and camera controls.
- [ ] Send chat messages in both directions and test the message counter.
- [ ] Join with a third participant and check the video grid and message replay.
- [ ] Start and stop screen sharing; verify the camera and normal layout return.
- [ ] Leave a meeting and verify the remote participant is removed.
- [ ] Open meeting history, verify the activity and try Rejoin Meeting.
- [ ] Log out and verify the dashboard redirects to authentication.

### Common issues

| Symptom | Check |
| --- | --- |
| Backend does not start | Verify `MONGO_URL`, database access and the configured port. |
| API request fails or returns 404 | Verify the frontend backend URL, API prefix and absence of a trailing slash. |
| Camera or microphone unavailable | Grant permissions, close competing applications and use HTTPS or localhost. |
| Participants cannot find each other | Open the same exact meeting URL and confirm Socket.IO reaches the backend. |
| Calls fail on different networks | The current STUN-only configuration may not establish a path through restrictive NAT/firewalls. |
| Screen-sharing control unavailable | Check whether the browser supports `getDisplayMedia`. |
| Shared meeting route returns 404 | Verify Cloudflare's SPA fallback configuration. |
| History cannot be loaded | Check that a valid token is present and MongoDB is reachable. |

## Current scope

CloseUp is a functional project demonstrating full-stack and real-time web communication. The following describe the existing implementation rather than guarantees of production service:

- Account authentication uses opaque tokens stored in the browser's local storage. The dashboard route guard checks token presence; activity APIs validate tokens in the database. Guest meetings do not require authenticated socket sessions.
- Meeting codes identify rooms but do not provide access-control guarantees. There is no host approval, waiting room or password-protected room implementation.
- WebRTC uses a configured Google STUN server; no TURN relay or dedicated media server is configured.
- Chat messages are transient backend-memory data, not durable conversation history; room chat state can remain in memory after participants leave.
- Meeting history records activity, not attendance duration or call recordings. Recording, transcription and scheduling are not implemented.
- Browser, device and network conditions determine the actual media experience. No production capacity, service availability or comparative latency guarantee is asserted.
- Keep credentials out of Git. Use your own database connection string and treat authentication tokens as sensitive. The current HTTP/signaling implementation is intended for project demonstration, not as a fully hardened production security model.

## Author

**Prateek Pradhan**

Computer Science and Engineering | KIIT University

[GitHub profile](https://github.com/pradhan-05p) · [CloseUp repository](https://github.com/pradhan-05p/CloseUp)

---

<div align="center">

**CloseUp — bringing conversations closer, one meeting at a time.**

If you find the project useful, consider starring the repository.

</div>
