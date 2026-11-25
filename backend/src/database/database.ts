import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataPath = path.resolve(import.meta.dirname, 'data/dashboardHistory.db');
export const database = new DatabaseSync(dataPath);
const sessionsTableSql = `CREATE TABLE IF NOT EXISTS session (
    id TEXT PRIMARY KEY,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    cwd TEXT
);`

const agentsTableSql = `CREATE TABLE IF NOT EXISTS agent (
    id TEXT PRIMARY KEY,
    parent_id TEXT,
    agent_type TEXT,
    created_at INTEGER NOT NULL,
    ended_at INTEGER,
    session_id TEXT,
    FOREIGN KEY(session_id) REFERENCES session(id)
);`

const contextFileTableSql = `CREATE TABLE IF NOT EXISTS context_file (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    hash TEXT NOT NULL
);`

const contextFileLoadTableSql = `CREATE TABLE IF NOT EXISTS context_file_load (
    id TEXT PRIMARY KEY,
    context_file_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    agent_goal TEXT,
    loaded_at INTEGER NOT NULL,
    load_reason TEXT,
    memory_type TEXT,
    file_path TEXT NOT NULL,
    FOREIGN KEY(context_file_id) REFERENCES context_file(id),
    FOREIGN KEY(agent_id) REFERENCES agent(id)
);`

const hookTableSql = `CREATE TABLE IF NOT EXISTS hook (
    id TEXT PRIMARY KEY,
    received_at INTEGER NOT NULL,
    session_id TEXT NOT NULL,
    hook_event_name TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    payload TEXT NOT NULL CHECK(json_valid(payload)),
    FOREIGN KEY(agent_id) REFERENCES agent(id),
    FOREIGN KEY(session_id) REFERENCES session(id)
);`

const transcriptTableSql = `CREATE TABLE IF NOT EXISTS transcript (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    meta TEXT,
    received_at INTEGER NOT NULL,
    content TEXT NOT NULL,
    FOREIGN KEY(session_id) REFERENCES session(id)
);`

database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    ${sessionsTableSql}
    ${agentsTableSql}
    ${contextFileTableSql}
    ${contextFileLoadTableSql}
    ${hookTableSql}
    ${transcriptTableSql}
    `
);