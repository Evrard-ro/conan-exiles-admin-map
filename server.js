const express = require('express')
const path = require('path')
const fs = require('fs')
const ini = require('ini')
const Database = require('better-sqlite3')

const app = express()
const PORT = process.env.PORT || 3001

const iniPath = path.join(__dirname, 'conan-exiles-admin-map.ini')
let dbPath = path.join(__dirname, 'game_0.db')

if (fs.existsSync(iniPath)) {
  const cfg = ini.parse(fs.readFileSync(iniPath, 'utf8'))
  if (cfg.database) dbPath = cfg.database
}

console.log('Using database:', dbPath)

const queries = {
  all: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id
        FROM buildings b
        LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id
        LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.x IS NOT NULL`,
  altars: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%BP_PL_Altar%'`,
  animalpens: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%AnimalPen%'`,
  buildings: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND (ap.class LIKE '%BuildFoundation%' OR ap.class LIKE '%BuildTriangleFoundation%')`,
  beds: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND (ap.class LIKE '%Bedroll%' OR ap.class LIKE '%Bed_%')`,
  campfires: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND (ap.class LIKE '%Bonfire%' OR ap.class LIKE '%CampFire%')`,
  chests: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%Chest%' AND ap.class NOT LIKE '%Vault%'`,
  crafting: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%BP_PL_Crafting%'`,
  maprooms: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%Maproom%'`,
  thrones: `SELECT ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id
        FROM buildings b LEFT JOIN actor_position ap ON b.object_id = ap.id
        LEFT JOIN guilds g ON g.guildid = b.owner_id LEFT JOIN characters c ON c.id = b.owner_id
        WHERE b.owner_id > 0 AND ap.class LIKE '%Throne%'`,
  players: `SELECT c.char_name, c.level, c.lastTimeOnline, g.name as guild_name, g.guildid as guild_id FROM characters c LEFT JOIN guilds g ON g.guildid = c.guild WHERE c.char_name IS NOT NULL`,
  clans: `SELECT guildid, name FROM guilds WHERE name IS NOT NULL ORDER BY name`
}

function runQuery(sql) {
  if (!fs.existsSync(dbPath)) return { error: 'Database not found', data: [] }
  const db = new Database(dbPath, { readonly: true, timeout: 15000 })
  try {
    const rows = db.prepare(sql).all()
    return { data: rows, update: new Date().toISOString() }
  } catch (err) {
    console.error('Query error:', err.message)
    return { error: err.message, data: [] }
  } finally {
    db.close()
  }
}

Object.keys(queries).forEach(kind => {
  app.get('/api/' + kind, (req, res) => res.json(runQuery(queries[kind])))
})

app.get('/api/:kind', (req, res) => {
  const kind = req.params.kind
  if (queries[kind]) return res.json(runQuery(queries[kind]))
  res.json({ data: [], update: new Date().toISOString() })
})

app.use(express.static(path.join(__dirname, 'public')))
app.use(express.static(__dirname))

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Admin Map running at http://localhost:${PORT}`)
})


