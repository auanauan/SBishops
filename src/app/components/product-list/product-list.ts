import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { Product } from '../../models';
import { ProductService, CartService } from '../../services';
import { ProductCard } from '../product-card/product-card';
import { CategoryFilter } from '../category-filter/category-filter';

@Component({
  selector: 'app-product-list',
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatPaginatorModule,
    ProductCard,
    CategoryFilter
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss'
})
export class ProductList implements OnInit {
  products: Product[] = [];
  loading = false;
  error: string | null = null;

  // Pagination
  totalProducts = 0;
  pageSize = 12;
  currentPage = 0;

  // Filters
  currentFilters: any = {};

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    const params = {
      limit: this.pageSize,
      offset: this.currentPage * this.pageSize,
      ...this.currentFilters
    };

    this.productService.getProducts(params).subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
        // Note: The API doesn't return total count, so we estimate
        this.totalProducts = products.length === this.pageSize ?
          (this.currentPage + 2) * this.pageSize :
          this.currentPage * this.pageSize + products.length;
      },
      error: (error) => {
        this.error = 'Failed to load products. Please try again.';
        this.loading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  onFilterChange(filters: any): void {
    this.currentFilters = filters;
    this.currentPage = 0; // Reset to first page when filters change
    this.loadProducts();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  onAddToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.snackBar.open(`${product.title} added to cart!`, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }

  onViewDetails(product: Product): void {
    this.router.navigate(['/product', product.id]);
  }

  retryLoad(): void {
    this.loadProducts();
  }

  trackByProductId(index: number, product: Product): number {
    return product.id;
  }
}
