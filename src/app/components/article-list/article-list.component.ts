import {Component, OnInit, inject, signal, computed, ChangeDetectionStrategy} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleListComponent  {
  private articleService = inject(ArticleService);

  articles = this.articleService.articles;


  getPreview(content: string): string {
    return content.substring(0, 100) + (content.length > 100 ? '...' : '');
  }

  deleteArticle(id: string): void {
    if (confirm('Вы уверены, что хотите удалить эту статью?')) {
      this.articleService.deleteArticle(id);
    }
  }

}
