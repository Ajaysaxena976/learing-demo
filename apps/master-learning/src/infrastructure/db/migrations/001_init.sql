-- Domain: Courses (Drafts & Published)
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY,
    instructor_id UUID NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2),
    status TEXT NOT NULL DEFAULT 'DRAFT', -- DRAFT, PUBLISHED, ARCHIVED
    content_hash TEXT, -- IPFS/Storage Hash
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chapters (
    id UUID PRIMARY KEY,
    course_id UUID NOT NULL REFERENCES courses(id),
    title TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    content_url TEXT
);
