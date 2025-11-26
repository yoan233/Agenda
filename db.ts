
import Dexie, { Table } from 'dexie';
import { Subject, Evaluation, Task, CalendarEvent, TimetableBlock, Course, CourseContent } from './types';

export class AgendaDB extends Dexie {
  subjects!: Table<Subject>;
  evaluations!: Table<Evaluation>;
  homeTasks!: Table<Task>;
  events!: Table<CalendarEvent>;
  timetable!: Table<TimetableBlock>;
  courses!: Table<Course>;
  course_content!: Table<CourseContent>;

  constructor() {
    super('AgendaIAReactDB');
    (this as any).version(1).stores({
      subjects: '++id, name, semester',
      evaluations: '++id, subject_id, date, type',
      homeTasks: '++id, category, priority, completed',
      events: '++id, date, category',
      timetable: '++id, day_of_week, start_time',
      courses: '++id, subject_id',
      course_content: '++id, course_id, category'
    });
  }
}

export const db = new AgendaDB();
    