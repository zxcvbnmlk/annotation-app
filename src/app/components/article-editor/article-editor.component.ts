import {Component, OnInit, OnDestroy, inject, signal, effect, ChangeDetectionStrategy} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { Annotation } from '../../models/article.model';

@Component({
  selector: 'app-article-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './article-editor.component.html',
  styleUrls: ['./article-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleEditorComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private articleService = inject(ArticleService);
  private annotationService = inject(AnnotationService);


  articleId = signal<string | null>(null);
  isNew = signal(true);
  articleTitle = signal('');
  articleContent = signal('');
  annotations = signal<Annotation[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.articleId.set(id);
    this.isNew.set(!id || id === 'new');

    if (!this.isNew() && id) {
      this.loadArticle();
    }
  }

  ngOnDestroy(): void {
    this.annotationService.destroyTooltip();
  }

  private loadArticle(): void {
    const article = this.articleService.getArticle(this.articleId()!);
    if (article) {
      this.articleTitle.set(article.title);
      this.articleContent.set(article.content);
      this.annotations.set(article.annotations || []);
    }
  }

  onContentChange(): void {
    if (!this.isNew() && this.annotations().length > 0) {
      const shouldClear = confirm('Изменение текста удалит все аннотации. Продолжить?');
      if (shouldClear) {
        this.annotations.set([]);
      } else {
        this.loadArticle();
      }
    }
  }

  saveArticle(): void {
    const title = this.articleTitle().trim();
    const content = this.articleContent().trim();

    if (!title) {
      alert('Введите заголовок статьи');
      return;
    }

    if (!content) {
      alert('Введите текст статьи');
      return;
    }

    if (this.isNew()) {
      const newArticle = this.articleService.createArticle({
        title,
        content,
        annotations: []
      });
      this.router.navigate(['/viewer', newArticle.id]);
    } else {
      this.articleService.updateArticle(this.articleId()!, {
        title,
        content,
        annotations: this.annotations()
      });
      this.router.navigate(['/viewer', this.articleId()]);
    }
  }

  removeAnnotation(annotationId: string): void {
    this.annotations.update(anns => anns.filter(a => a.id !== annotationId));
  }

  updateTitle(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.articleTitle.set(input.value);
  }

  updateContent(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.articleContent.set(textarea.value);
  }


}
