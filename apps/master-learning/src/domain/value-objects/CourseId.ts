import { v4 as uuidv4 } from 'uuid';

export class CourseId {
    constructor(private readonly id: string = uuidv4()) { }

    get value(): string {
        return this.id;
    }
}
