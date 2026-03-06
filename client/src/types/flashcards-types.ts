export interface Subject {
  id: string;
  createdAt: string;
  title: string;
  description: string;
  userId: string;
}

export interface Item {
  id: string;
  createdAt: string;
  question: string;
  answer: string;
  type: string;
  userId: string;
  subjectId: string;
}