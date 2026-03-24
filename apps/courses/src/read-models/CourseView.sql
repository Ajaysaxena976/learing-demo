CREATE TABLE IF NOT EXISTS public_courses (
    course_id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    published_at TIMESTAMP,
    instructor_name VARCHAR(255),
    total_enrolled INTEGER DEFAULT 0
);

CREATE INDEX idx_courses_published ON public_courses(published_at);
