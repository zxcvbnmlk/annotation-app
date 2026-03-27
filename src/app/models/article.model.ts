export interface Annotation {
  id: string;
  startOffset: number;
  endOffset: number;
  text: string;
  color: string;
  note: string;
  createdAt: Date;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  annotations: Annotation[];
  createdAt: Date;
  updatedAt: Date;
}
