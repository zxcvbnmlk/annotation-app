import { Injectable, signal, computed, effect } from '@angular/core';
import { Article } from '../models/article.model';

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private readonly STORAGE_KEY = 'articles';
  private articlesSignal = signal<Article[]>([]);

  // Публичные сигналы
  public articles = this.articlesSignal.asReadonly();
  public articlesCount = computed(() => this.articlesSignal().length);

  constructor() {
    this.loadArticles();

    // Автоматическое сохранение при изменении
    effect(() => {
      this.saveArticles(this.articlesSignal());
    });
  }

  private loadArticles(): void {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    const articles = stored ? JSON.parse(stored) : [];
    this.articlesSignal.set(articles);
  }

  private saveArticles(articles: Article[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(articles));
  }

  getArticle(id: string): Article | undefined {
    return this.articlesSignal().find(a => a.id === id);
  }

  createArticle(article: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>): Article {
    const newArticle: Article = {
      ...article,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.articlesSignal.update(articles => [...articles, newArticle]);
    return newArticle;
  }

  updateArticle(id: string, updates: Partial<Article>): void {
    this.articlesSignal.update(articles => {
      const index = articles.findIndex(a => a.id === id);
      if (index !== -1) {
        const updatedArticle = {
          ...articles[index],
          ...updates,
          updatedAt: new Date()
        };
        const newArticles = [...articles];
        newArticles[index] = updatedArticle;
        return newArticles;
      }
      return articles;
    });
  }

  deleteArticle(id: string): void {
    this.articlesSignal.update(articles => articles.filter(a => a.id !== id));
  }
}
