-- Domain: Gamification Profile
CREATE TABLE IF NOT EXISTS player_profiles (
    user_id UUID PRIMARY KEY,
    xp BIGINT DEFAULT 0,
    level INTEGER DEFAULT 1,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS badges (
    id UUID PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    icon_url TEXT
);

CREATE TABLE IF NOT EXISTS player_badges (
    user_id UUID NOT NULL REFERENCES player_profiles(user_id),
    badge_id UUID NOT NULL REFERENCES badges(id),
    earned_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id, badge_id)
);
