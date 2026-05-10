import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Article } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-article-card',
  templateUrl: './article-card.component.html',
  styleUrls: ['./article-card.component.css']
})
export class ArticleCardComponent {
  @Input() article!: Article;
  @Output() edit = new EventEmitter<Article>();
  @Output() delete = new EventEmitter<Article>();

  deleting = false;

  constructor(private authService: AuthService) {}

  get isOwner(): boolean {
    const currentUser = this.authService.currentUser;
    if (!currentUser) return false;
    return String(currentUser.id) === String(this.article.authorId);
  }

  getReadTime(content: string): number {
    const words = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  onEdit(): void {
    this.edit.emit(this.article);
  }

  onDelete(): void {
    if (confirm(`Delete "${this.article.title}"?`)) {
      this.deleting = true;
      this.delete.emit(this.article);
    }
  }
}
