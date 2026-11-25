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
    created_at INTEGER NOT NULL,
    session_id TEXT,
    FOREIGN KEY(session_id) REFERENCES session(id)
);`

const contextFileTableSql = `CREATE TABLE IF NOT EXISTS contextFile (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    loaded_at INTEGER NOT NULL,
    hash TEXT NOT NULL,
    changed_since INTEGER NOT NULL CHECK(changed_since BETWEEN 0 AND 1)
);`

const contextFileEvalTableSql = `CREATE TABLE IF NOT EXISTS contextFileEval (
    id TEXT PRIMARY KEY,
    context_file_id TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    agent_goal TEXT,
    usefulness INTEGER NOT NULL CHECK(usefulness BETWEEN 0 AND 100),
    FOREIGN KEY(context_file_id) REFERENCES contextFile(id),
    FOREIGN KEY(agent_id) REFERENCES agent(id)
);`

const hookTableSql = `CREATE TABLE IF NOT EXISTS hook (
    id TEXT PRIMARY KEY,
    received_at INTEGER NOT NULL,
    session_id TEXT NOT NULL,
    hook_event_name TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    payload TEXT NOT NULL CHECK(json_valid(payload))
);`

database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    ${sessionsTableSql}
    ${agentsTableSql}
    ${contextFileTableSql}
    ${contextFileEvalTableSql}
    ${hookTableSql}
    `
);