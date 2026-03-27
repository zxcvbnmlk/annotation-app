import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  HostListener,
  inject,
  signal,
  ChangeDetectionStrategy, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { Annotation } from '../../models/article.model';

@Component({
  selector: 'app-article-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './article-viewer.component.html',
  styleUrls: ['./article-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleViewerComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('contentContainer') contentContainer!: ElementRef<HTMLDivElement>;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private articleService = inject(ArticleService);
  private annotationService = inject(AnnotationService);

  articleId = signal<string | null>(null);
  articleTitle = signal('');
  articleContent = signal('');
  annotations = signal<Annotation[]>([]);
  isAnnotating = signal(false);
  showAnnotationModal = signal(false);
  selectedText = signal('');
  selectedRange = signal<{ startOffset: number; endOffset: number } | null>(null);
  selectedColor = signal('#ffeb3b');
  annotationNote = signal('');

  colors = signal([
    '#ffeb3b', // желтый
    '#ff9800', // оранжевый
    '#f44336', // красный
    '#4caf50', // зеленый
    '#2196f3', // синий
    '#9c27b0'  // фиолетовый
  ]);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.articleId.set(id);
    if (id) {
      this.loadArticle();
    }
  }

  ngAfterViewInit(): void {
    this.renderContent();
  }

  @HostListener('mouseup')
  onMouseUp(): void {
    if (this.isAnnotating()) {
      this.onTextSelect();
    }
  }

  private loadArticle(): void {
    const article = this.articleService.getArticle(this.articleId()!);
    if (article) {
      this.articleTitle.set(article.title);
      this.articleContent.set(article.content);
      this.annotations.set(article.annotations || []);
      this.renderContent();
    } else {
      this.router.navigate(['/']);
    }
  }

  private renderContent(): void {
    if (this.contentContainer) {
      this.annotationService.applyAnnotations(
        this.contentContainer.nativeElement,
        this.annotations(),
        this.articleContent()
      );
    }
  }

  startAnnotation(): void {
    this.isAnnotating.update(value => !value);
    if (!this.isAnnotating()) {
      this.clearSelection();
    }
  }

  onTextSelect(): void {
    const selection = this.annotationService.getSelectedTextAndRange(
      this.contentContainer.nativeElement
    );

    if (selection && selection.text.trim()) {
      this.selectedText.set(selection.text);
      this.selectedRange.set({
        startOffset: selection.startOffset,
        endOffset: selection.endOffset
      });
      this.showAnnotationModal.set(true);
      this.isAnnotating.set(false);
      this.clearSelection();
    }
  }

  saveAnnotation(): void {
    const range = this.selectedRange();
    const note = this.annotationNote().trim();

    if (!range || !note) {
      alert('Пожалуйста, введите примечание');
      return;
    }

    const newAnnotation: Annotation = {
      id: crypto.randomUUID(),
      startOffset: range.startOffset,
      endOffset: range.endOffset,
      text: this.selectedText(),
      color: this.selectedColor(),
      note: note,
      createdAt: new Date()
    };

    this.annotations.update(anns => [...anns, newAnnotation]);

    this.articleService.updateArticle(this.articleId()!, {
      annotations: this.annotations()
    });

    this.renderContent();
    this.closeModal();
  }

  closeModal(): void {
    this.showAnnotationModal.set(false);
    this.selectedText.set('');
    this.annotationNote.set('');
    this.selectedRange.set(null);
    this.selectedColor.set('#ffeb3b');
    this.clearSelection();
  }

  private clearSelection(): void {
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  }

  updateAnnotationNote(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.annotationNote.set(textarea.value);
  }

  selectColor(color: string): void {
    this.selectedColor.set(color);
  }

  ngOnDestroy(): void {
    this.annotationService.destroyTooltip();
  }
}
