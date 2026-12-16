CREATE TABLE IF NOT EXISTS best(
 stage INTEGER NOT NULL, player TEXT NOT NULL, name TEXT NOT NULL,
 score INTEGER NOT NULL, hearts INTEGER NOT NULL, ticks INTEGER NOT NULL,
 PRIMARY KEY(stage,player)
);
CREATE INDEX IF NOT EXISTS podium ON best(stage,score DESC,ticks);

-- Separate season: old scores cannot be recomputed without action logs.
CREATE TABLE IF NOT EXISTS campaign(
 player TEXT NOT NULL, stage INTEGER NOT NULL CHECK(stage BETWEEN 1 AND 6),
 name TEXT NOT NULL, score INTEGER NOT NULL, ticks INTEGER NOT NULL,
 PRIMARY KEY(player,stage)
);
