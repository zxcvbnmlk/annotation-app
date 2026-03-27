import { Injectable } from '@angular/core';
import { Annotation } from '../models/article.model';

@Injectable({
  providedIn: 'root'
})
export class AnnotationService {
  private tooltipElement: HTMLElement | null = null;
  private activeContainer: HTMLElement | null = null;
  private boundMouseEnterHandler: ((e: MouseEvent) => void) | null = null;
  private boundMouseLeaveHandler: (() => void) | null = null;

  constructor() {
    this.createTooltipElement();
  }

  createTooltipElement(): void {
    this.tooltipElement = document.createElement('div');
    this.tooltipElement.className = 'annotation-tooltip';
    document.body.appendChild(this.tooltipElement);
  }

  applyAnnotations(container: HTMLElement, annotations: Annotation[], originalText: string): void {
    if (!container) return;

    // Очищаем предыдущие слушатели
    this.cleanupDelegatedEvents();

    container.setAttribute('data-original-text', originalText);
    container.innerHTML = '';

    if (!annotations.length) {
      container.textContent = originalText;
      return;
    }

    const sortedAnnotations = [...annotations].sort((a, b) => a.startOffset - b.startOffset);

    let lastIndex = 0;
    const fragments: (string | { text: string; annotation: Annotation })[] = [];

    for (const annotation of sortedAnnotations) {
      if (annotation.startOffset > lastIndex) {
        fragments.push(originalText.substring(lastIndex, annotation.startOffset));
      }

      fragments.push({
        text: originalText.substring(annotation.startOffset, annotation.endOffset),
        annotation: annotation
      });

      lastIndex = annotation.endOffset;
    }

    if (lastIndex < originalText.length) {
      fragments.push(originalText.substring(lastIndex));
    }

    for (const fragment of fragments) {
      if (typeof fragment === 'string') {
        container.appendChild(document.createTextNode(fragment));
      } else {
        const span = this.createAnnotationSpan(fragment.text, fragment.annotation);
        container.appendChild(span);
      }
    }

    this.setupDelegatedEvents(container);
  }

  private createAnnotationSpan(text: string, annotation: Annotation): HTMLElement {
    const span = document.createElement('span');
    span.className = 'annotation';
    span.textContent = text;
    span.setAttribute('data-annotation-id', annotation.id);
    span.setAttribute('data-note', annotation.note);
    span.setAttribute('data-color', annotation.color);
    span.style.cssText = `
      background-color: ${annotation.color};
      cursor: pointer;
      position: relative;
      transition: all 0.2s;
    `;

    return span;
  }

  private setupDelegatedEvents(container: HTMLElement): void {

    this.activeContainer = container;


    this.boundMouseEnterHandler = this.onMouseEnter.bind(this);
    this.boundMouseLeaveHandler = this.onMouseLeave.bind(this);

    container.addEventListener('mouseover', this.boundMouseEnterHandler);
    container.addEventListener('mouseout', this.boundMouseLeaveHandler);
  }

  private onMouseEnter(event: MouseEvent): void {
    let target = event.target as HTMLElement;


    if (target.nodeType === Node.TEXT_NODE) {
      target = target.parentElement as HTMLElement;
    }

    const annotationSpan = target.closest('.annotation') as HTMLElement | null;

    if (!annotationSpan) return;

    if (annotationSpan) {
      const note = annotationSpan.dataset['note'];
      if (note) {
        this.showTooltip(event, note);
      }
    }
  }


  private onMouseLeave(): void {
    this.hideTooltip();

    // Сбрасываем эффекты наведения на всех аннотациях
    if (this.activeContainer) {
      const annotations = this.activeContainer.querySelectorAll('.annotation');
      annotations.forEach(span => {
        (span as HTMLElement).style.transform = '';
        (span as HTMLElement).style.opacity = '';
      });
    }
  }


  private cleanupDelegatedEvents(): void {
    if (this.activeContainer && this.boundMouseEnterHandler && this.boundMouseLeaveHandler) {
      this.activeContainer.removeEventListener('mouseenter', this.boundMouseEnterHandler);
      this.activeContainer.removeEventListener('mouseleave', this.boundMouseLeaveHandler);
      this.activeContainer = null;
      this.boundMouseEnterHandler = null;
      this.boundMouseLeaveHandler = null;
    }
  }

  private showTooltip(event: MouseEvent, note: string): void {
    console.log('show tooltip', note);
    if (!this.tooltipElement) return;
    console.log('note',note)
    this.tooltipElement.textContent = note;
    this.tooltipElement.classList.add('visible');

    const x = event.clientX + 10;
    const y = event.clientY - 40;

    this.tooltipElement.style.left = `${x}px`;
    this.tooltipElement.style.top = `${y}px`;
  }

  private hideTooltip(): void {
    if (this.tooltipElement) {
      this.tooltipElement.classList.remove('visible');
    }
  }

  getSelectedTextAndRange(container: HTMLElement): { text: string; startOffset: number; endOffset: number } | null {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return null;

    const range = selection.getRangeAt(0);

    // Проверяем, что выделение внутри контейнера
    if (!container.contains(range.commonAncestorContainer)) {
      return null;
    }

    const preSelectionRange = range.cloneRange();
    preSelectionRange.selectNodeContents(container);
    preSelectionRange.setEnd(range.startContainer, range.startOffset);
    const startOffset = preSelectionRange.toString().length;

    const selectedText = selection.toString();
    const endOffset = startOffset + selectedText.length;

    return {
      text: selectedText,
      startOffset,
      endOffset
    };
  }



  // очищает все слушателей
  destroyTooltip(): void {
    this.cleanupDelegatedEvents();


  }


}
