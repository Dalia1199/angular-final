import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { ArticleService } from '../../../core/services/article.service';
import { Article } from '../../../core/models/models';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  standalone: false,
  selector: 'app-article-list',
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.css']
})
export class ArticleListComponent implements OnInit, OnDestroy {
  articles: Article[] = [];
  loading = false;
  error = '';
  private routerSub!: Subscription;

  constructor(private articleService: ArticleService, private router: Router) {}

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('currentUser');
  }

  ngOnInit(): void {
    this.loadArticles();

    // reload articles when user navigates back to /articles from another page
    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd && (e as NavigationEnd).urlAfterRedirects === '/articles')
    ).subscribe(() => {
      this.loadArticles();
    });
  }

  ngOnDestroy(): void {
    if (this.routerSub) this.routerSub.unsubscribe();
  }

  loadArticles(): void {
    this.loading = true;
    this.error = '';
    this.articleService.getAll().subscribe({
      next: (articles) => {
        this.articles = articles;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message;
        this.loading = false;
      }
    });
  }

  onEdit(article: Article): void {
    this.router.navigate(['/editor', article.id]);
  }

  onDelete(article: Article): void {
    this.articleService.delete(article.id!).subscribe({
      next: () => {
        this.articles = this.articles.filter(a => a.id !== article.id);
      },
      error: (err) => {
        this.error = err.message;
      }
    });
  }
}
