import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models';
import { ProductService } from '../../services';

@Component({
  selector: 'app-category-filter',
  imports: [
    CommonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    FormsModule
  ],
  templateUrl: './category-filter.html',
  styleUrl: './category-filter.scss'
})
export class CategoryFilter implements OnInit {
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  searchQuery: string = '';
  priceMin: number | null = null;
  priceMax: number | null = null;

  @Output() filterChange = new EventEmitter<{
    categoryId?: number;
    searchQuery?: string;
    priceMin?: number;
    priceMax?: number;
  }>();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  onCategoryChange(): void {
    this.emitFilterChange();
  }

  onSearchChange(): void {
    this.emitFilterChange();
  }

  onPriceChange(): void {
    this.emitFilterChange();
  }

  clearFilters(): void {
    this.selectedCategoryId = null;
    this.searchQuery = '';
    this.priceMin = null;
    this.priceMax = null;
    this.emitFilterChange();
  }

  getCategoryName(categoryId: number | null): string {
    if (!categoryId) return '';
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : '';
  }

  private emitFilterChange(): void {
    const filters: any = {};

    if (this.selectedCategoryId) {
      filters.categoryId = this.selectedCategoryId;
    }

    if (this.searchQuery.trim()) {
      filters.searchQuery = this.searchQuery.trim();
    }

    if (this.priceMin !== null && this.priceMin >= 0) {
      filters.priceMin = this.priceMin;
    }

    if (this.priceMax !== null && this.priceMax >= 0) {
      filters.priceMax = this.priceMax;
    }

    this.filterChange.emit(filters);
  }
}
