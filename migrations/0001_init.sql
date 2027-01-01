CREATE TABLE creators (
    pubkey TEXT PRIMARY KEY,
    name TEXT NOT NULL
);
CREATE TABLE works (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL REFERENCES creators(pubkey),
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('image', '3d')),
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'withdrawn', 'hidden')),
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    version INTEGER NOT NULL DEFAULT 1
);
CREATE UNIQUE INDEX works_owner_url ON works(owner, url) WHERE status != 'withdrawn';
CREATE INDEX works_status_owner_updated ON works(status, owner, updated_at DESC);
CREATE TABLE reports (
    id TEXT PRIMARY KEY,
    work_id TEXT NOT NULL REFERENCES works(id),
    reporter TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (work_id, reporter)
);
