# Mock data (testing only)

The app runs fully offline from these two files. Nothing is sent to a server.

## Test accounts

| Email | Password | What you will see |
|---|---|---|
| `layla@sard.library` | `Sard@2026` | Full library: books in progress, downloads, favorites, SARD Plus plan |
| `demo@sard.library` | `Demo@2026` | Empty account, to see the empty states |

You can also create new accounts from the Register screen. They are saved on the device.

## Files

- `books.json`: catalog (books, chapters, reviews, categories, featured collection, trending searches).
- `users.json`: seeded users with their library. Passwords are **not** stored: each user has a random
  `salt` and a `passwordHash` = SHA-256 of `salt:password`, re-hashed 200 times (see `hashIterations`).

To add a user, generate the salt and hash with Node:

```js
const c = require('crypto');
const sha = s => c.createHash('sha256').update(s).digest('hex');
const salt = c.randomBytes(16).toString('hex');
let h = sha(`${salt}:MyPassword1`);
for (let i = 1; i < 200; i++) h = sha(h + salt);
console.log({ salt, passwordHash: h });
```

## Security in the demo

`src/shared/data/authService.ts`: salted and iterated hashes, constant-time comparison, the same error for a
wrong email or wrong password, a 30-second lock after 5 failed attempts, and a session that holds only a
random token and expires after 7 days. The signed-in user object never includes the hash or salt.

## Moving to a real backend

Only two files talk to the data:

- `src/shared/data/catalog.ts`: replace the bodies of the `catalog` functions with API calls.
- `src/shared/data/authService.ts`: replace `login`, `register`, `restore`, `logout`, `loadUserData`, `saveUserData`.

With a real server, hash passwords on the server (bcrypt or argon2), never in the app, and keep the session
token in the Keychain / Keystore (for example `react-native-keychain`) instead of AsyncStorage.
