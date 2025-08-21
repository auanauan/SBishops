import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { Cart, CartItem, Product } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartSubject = new BehaviorSubject<Cart>({
    items: [],
    totalItems: 0,
    totalPrice: 0
  });

  public cart$ = this.cartSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Load cart from localStorage on service initialization
    this.loadCartFromStorage();
  }

  // Get current cart
  getCart(): Cart {
    return this.cartSubject.value;
  }

  // Add item to cart
  addToCart(product: Product, quantity: number = 1, selectedSize?: string, selectedColor?: string): void {
    const currentCart = this.getCart();
    const existingItemIndex = currentCart.items.findIndex(
      item => item.product.id === product.id &&
               item.selectedSize === selectedSize &&
               item.selectedColor === selectedColor
    );

    if (existingItemIndex > -1) {
      // Update quantity if item already exists
      currentCart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      const newItem: CartItem = {
        id: this.generateCartItemId(),
        product,
        quantity,
        selectedSize,
        selectedColor
      };
      currentCart.items.push(newItem);
    }

    this.updateCart(currentCart);
  }

  // Remove item from cart
  removeFromCart(itemId: string): void {
    const currentCart = this.getCart();
    currentCart.items = currentCart.items.filter(item => item.id !== itemId);
    this.updateCart(currentCart);
  }

  // Update item quantity
  updateQuantity(itemId: string, quantity: number): void {
    const currentCart = this.getCart();
    const itemIndex = currentCart.items.findIndex(item => item.id === itemId);

    if (itemIndex > -1) {
      if (quantity <= 0) {
        this.removeFromCart(itemId);
      } else {
        currentCart.items[itemIndex].quantity = quantity;
        this.updateCart(currentCart);
      }
    }
  }

  // Clear cart
  clearCart(): void {
    const emptyCart: Cart = {
      items: [],
      totalItems: 0,
      totalPrice: 0
    };
    this.updateCart(emptyCart);
  }

  // Get cart item count
  getCartItemCount(): Observable<number> {
    return new Observable(observer => {
      this.cart$.subscribe(cart => {
        observer.next(cart.totalItems);
      });
    });
  }

  // Private methods
  private updateCart(cart: Cart): void {
    cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
    cart.totalPrice = cart.items.reduce((total, item) => total + (item.product.price * item.quantity), 0);

    this.cartSubject.next(cart);
    this.saveCartToStorage(cart);
  }

  private generateCartItemId(): string {
    return Date.now().toString() + Math.random().toString(36).substring(2, 11);
  }

  private saveCartToStorage(cart: Cart): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('ecommerce-cart', JSON.stringify(cart));
    }
  }

  private loadCartFromStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedCart = localStorage.getItem('ecommerce-cart');
      if (savedCart) {
        try {
          const cart = JSON.parse(savedCart);
          this.cartSubject.next(cart);
        } catch (error) {
          console.error('Error loading cart from storage:', error);
        }
      }
    }
  }
}
