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
  all: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and (ap.class like '%BP_PL_Altar%' or ap.class like '%BP_PL_Bed_%' or ap.class like '%BP_PL_Bedroll_%' or ap.class like '%BP_PL_Chair_Throne%' or ap.class like '%BP_PL_Crafting%' or ap.class like '%BuildFoundation%' or ap.class like '%BuildTriangleFoundation%' or ap.class like '%BP_PL_Chest%' or ap.class like '%BP_PL_Maproom%' or ap.class like '%BP_PL_Water_Well%' or ap.class like '%BP_PL_WorkStation%' or ap.class like '%Trebuchet_V2%' or ap.class like '%Pippi%')`,
  crafting: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Crafting%'`,
  altars: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Altar%'`,
  thrones: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Chair_Throne%'`,
  animalpens: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Crafting_Station_AnimalPen%'`,
  beds: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and (ap.class like '%BP_PL_Bedroll_%' or ap.class like '%BP_PL_Bed_%')`,
  buildings: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and (ap.class like '%BuildFoundation%' or ap.class like '%BuildTriangleFoundation%')`,
  campfires: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and (ap.class like '%BP_PL_Crafting_CampFire%' or ap.class like '%BP_PL_Crafting_Bonfire%')`,
  chests: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Chest%'`,
  maprooms: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Maproom%'`,
  trebuchets: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%Trebuchet_V2%'`,
  vaults: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Chest_Vault%'`,
  waterwells: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Water_Well%'`,
  wheelsofpain: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%wheelofpain%'`,
  crabpots: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Crafting_CrabPot%'`,
  fishnets: `select ap.class, ap.x, ap.y, ap.z, g.name as guild_name, g.guildid as guild_id, c.char_name, c.id as char_id, b.owner_id from buildings as b left outer join actor_position as ap on b.object_id = ap.id left outer join guilds as g on g.guildid = b.owner_id left outer join characters as c on c.id = b.owner_id where b.owner_id > 0 and ap.class like '%BP_PL_Crafting_FishNet%'`,
  players: `select c.id as char_id, c.char_name, g.name as guild_name, g.guildid as guild_id, case c.rank WHEN '3' then 'Guild master' WHEN '2' then 'Officer' WHEN '1' then 'Member' WHEN '0' then 'Recruit' ELSE c.rank END as rank, c.level as level, datetime(c.lastTimeOnline, 'unixepoch') as last_online, ap.x, ap.y, ap.z from characters as c left outer join actor_position as ap on c.id = ap.id left outer join guilds as g on g.guildid = c.guild order by last_online desc`,
  pets: `select ap.x, ap.y, ap.z, petname.value as name, petinfo.value as info, petowner.value as owner from actor_position as ap left outer join properties as petname on petname.object_id = ap.id and petname.name like '%petname' left outer join properties as petinfo on petinfo.object_id = ap.id and petinfo.name like '%thrallinfo' left outer join properties as petowner on petowner.object_id = ap.id and petowner.name like '%owner%' where ap.class like '%wildlife%pet%' or ap.class like '%pict_wildlife%'`,
  thralls: `select ap.x, ap.y, ap.z, c.char_name, c.id as char_id, g.name as guild_name, g.guildid as guild_id, p.owner_id from properties as p left outer join actor_position as ap on p.object_id = ap.id left outer join characters as c on c.id = p.owner_id left outer join guilds as g on g.guildid = p.owner_id where p.name = 'BP_NPCCharacter_C'`
}

function runQuery(sql) {
  if (!fs.existsSync(dbPath)) {
    return { error: 'Database not found: ' + dbPath, data: [] }
  }
  const db = new Database(dbPath, { readonly: true, timeout: 5000 })
  try {
    const rows = db.prepare(sql).all()
    return { data: rows, update: new Date().toISOString() }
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
app.use('/assets/tiles', express.static('/tmp/conan-admin-map/public/assets/tiles'))
app.use('/assets/tiles-siptah', express.static('/tmp/conan-admin-map/public/assets/tiles-siptah'))

app.listen(PORT, () => {
  console.log(`Simple Admin Map running at http://localhost:${PORT}`)
})

