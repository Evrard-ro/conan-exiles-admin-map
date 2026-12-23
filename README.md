# Conan Exiles Admin Map — Simple Version

Clean, fast rebuild based on the original germanrcuriel approach, with tabbed filters, player list, and clan filter.

## Features

- Fast Leaflet map (no clustering)
- Switch between **Exiled Lands (EL)** and **Isle of Siptah (SI)**
- Tabbed sidebar: Filters / Player List / Clan Filter
- Click any marker to copy a `TeleportPlayer x y z` command
- Age filter
- Refresh button
- Reads `game_0.db` via better-sqlite3

## Quick start

1. Clone the repo
2. Edit `conan-exiles-admin-map.ini` and set the full path to your `game_0.db`
3. Install and run:

```bash
npm install
npm start
```

Open http://localhost:3001

## Tiles

Place map tiles here (WebP):

- Exiled Lands: `public/assets/tiles/{z}/{x}/{y}.webp`
- Isle of Siptah: `public/assets/tiles-siptah/{z}/{x}/{y}.webp`

You can copy them from the Evrard-ro repo or use your own high-quality set.

## Config

`conan-exiles-admin-map.ini`:

```ini
[SETTINGS]
language = en
port = 3001

[CONAN_EXILES]
database = game_0.db

[USERS]
; Leave this section empty or delete it to disable login
superadmin = secretpass
```

## API

- `/api/all`
- `/api/players`
- `/api/buildings`
- `/api/thralls`
- `/api/chests`
- `/api/altars`

This version is intentionally small and fast.
