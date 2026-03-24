export class CourseRules {
    static isTitleValid(title: string): boolean {
        return title.length >= 5 && title.length <= 100;
    }
}
