import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatBadgeModule } from '@angular/material/badge';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { CartService, AuthService } from './services';
import { UserProfile } from './models';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, MatBadgeModule, MatIconModule, MatButtonModule, MatMenuModule],
  template: `
    <!-- Angular E-commerce App -->
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <h1 class="app-title">🛒 E-Commerce Store</h1>
          <nav class="app-nav">
            <a routerLink="/products" routerLinkActive="active">Products</a>
            <a routerLink="/cart" routerLinkActive="active" class="cart-link">
              <mat-icon>shopping_cart</mat-icon>
              <span [matBadge]="cartItemCount" matBadgeColor="warn" [matBadgeHidden]="cartItemCount === 0">
                Cart
              </span>
            </a>

            <!-- Auth Navigation -->
            @if (currentUser) {
              <div class="user-menu">
                <button mat-button [matMenuTriggerFor]="userMenu" class="user-button">
                  <img [src]="currentUser.avatar" [alt]="currentUser.name" class="user-avatar">
                  <span>{{ currentUser.name }}</span>
                  <mat-icon>arrow_drop_down</mat-icon>
                </button>
                <mat-menu #userMenu="matMenu">
                  <button mat-menu-item (click)="logout()">
                    <mat-icon>logout</mat-icon>
                    <span>Logout</span>
                  </button>
                </mat-menu>
              </div>
            } @else {
              <a routerLink="/login" routerLinkActive="active" class="auth-link">
                <mat-icon>login</mat-icon>
                Login
              </a>
            }
          </nav>
        </div>
      </header>

      <main class="app-main">
        <router-outlet></router-outlet>
      </main>

      <footer class="app-footer">
        <p>&copy; 2024 E-Commerce Store. Built with Angular & Fake API.</p>
      </footer>
    </div>
  `,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('angular-ecommerce');
  cartItemCount = 0;
  currentUser: UserProfile | null = null;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {
    console.log('App component initialized');
  }

  ngOnInit(): void {
    this.cartService.cart$.subscribe(cart => {
      this.cartItemCount = cart.totalItems;
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/products']);
  }
}
