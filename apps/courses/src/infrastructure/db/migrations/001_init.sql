-- Read Model: Public Course Catalog
-- Optimised for search and filtering
CREATE TABLE IF NOT EXISTS catalog_courses (
    course_id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    instructor_name TEXT,
    price DECIMAL(10, 2),
    rating_avg DECIMAL(3, 2),
    student_count INTEGER,
    tags TEXT[],
    published_at TIMESTAMP,
    search_vector tsvector -- For Full Text Search
);

CREATE INDEX idx_catalog_search ON catalog_courses USING GIN(search_vector);
