import { CourseId } from '../value-objects/CourseId';
import { CourseRules } from '../rules/CourseRules';

export enum CourseStatus {
    DRAFT = 'DRAFT',
    PUBLISHED = 'PUBLISHED',
    ARCHIVED = 'ARCHIVED'
}

export class Course {
    private constructor(
        public readonly id: CourseId,
        public title: string,
        public description: string,
        public status: CourseStatus,
        public readonly createdAt: Date
    ) { }

    static create(title: string, description: string): Course {
        if (!CourseRules.isTitleValid(title)) {
            throw new Error('Invalid course title');
        }
        return new Course(new CourseId(), title, description, CourseStatus.DRAFT, new Date());
    }

    publish(): void {
        if (this.status === CourseStatus.PUBLISHED) {
            throw new Error('Course already published');
        }
        this.status = CourseStatus.PUBLISHED;
    }
}
