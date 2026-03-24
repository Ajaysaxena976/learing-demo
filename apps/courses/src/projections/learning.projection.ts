export class LearningProjection {
    async handleCoursePublished(event: any): Promise<void> {
        const { courseId, title, publishedAt } = event.payload;
        console.log(`[Courses] Projecting published course ${title} (${courseId})`);

        // In a real app, execute:
        // INSERT INTO public_courses (course_id, title, published_at) VALUES ($1, $2, $3)
        // ON CONFLICT (course_id) DO UPDATE SET title = $2, published_at = $3;
    }
}
