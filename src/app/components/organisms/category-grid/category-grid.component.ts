import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryCardComponent } from '../../molecules/category-card/category-card.component';
import { AsvsCategory } from '../../../models/asvs.model';

@Component({
  selector: 'app-category-grid',
  standalone: true,
  imports: [CommonModule, CategoryCardComponent],
  template: `
    <div class="space-y-5">
      <div>
        <h2 class="text-base font-bold text-slate-800">ASVS Categories</h2>
        <p class="text-xs text-slate-400 mt-0.5">Click on a category to view and assess its requirements</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <app-category-card
          *ngFor="let item of categories; trackBy: trackByCategoryName"
          [category]="item.category"
          [categoryName]="item.name"
          [count]="item.count"
          [description]="item.description"
          [pass]="item.pass"
          [fail]="item.fail"
          (viewRequirements)="onViewRequirements($event)"
          (moreInfo)="onMoreInfo($event)"
        ></app-category-card>
      </div>
    </div>
  `,
})
export class CategoryGridComponent {
  @Input() categories: Array<{
    category: AsvsCategory;
    name: string;
    count: number;
    description: string;
    pass: number;
    fail: number;
  }> = [];
  @Input() totalRequirements = 0;

  @Output() viewRequirements = new EventEmitter<AsvsCategory>();
  @Output() moreInfo = new EventEmitter<AsvsCategory>();

  onViewRequirements(category: AsvsCategory): void { this.viewRequirements.emit(category); }
  onMoreInfo(category: AsvsCategory): void { this.moreInfo.emit(category); }
  trackByCategoryName(_: number, item: any): string { return item.category; }
}