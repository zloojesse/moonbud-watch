-- One-time upgrade for six-stage installations. D1 file import is atomic.
-- Preserve the original table and tie-break order. The Worker enforces published levels.
ALTER TABLE campaign RENAME TO campaign_six_backup;
CREATE TABLE campaign(
 player TEXT NOT NULL, stage INTEGER NOT NULL CHECK(stage >= 1),
 name TEXT NOT NULL, score INTEGER NOT NULL, ticks INTEGER NOT NULL,
 PRIMARY KEY(player,stage)
);

INSERT INTO campaign(rowid,player,stage,name,score,ticks)
SELECT rowid,player,stage,name,score,ticks FROM campaign_six_backup;
