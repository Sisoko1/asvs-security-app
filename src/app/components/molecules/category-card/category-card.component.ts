import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AsvsCategory } from '../../../models/asvs.model';

@Component({
  selector: 'app-category-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    
      <a [routerLink]="['/category', category]"
      class="block group bg-white border border-slate-200 rounded-xl p-5 shadow-sm
             hover:shadow-md hover:border-blue-400 transition-all duration-200 cursor-pointer
             focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
    >
      <div class="flex items-start justify-between mb-2">
        <h3 class="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors leading-tight">
          {{ categoryName }}
        </h3>
        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 ml-2 flex-shrink-0 font-mono">
          {{ count }}
        </span>
      </div>
      <p class="text-slate-400 text-xs mb-4 leading-relaxed">{{ description }}</p>
      <div class="h-1 bg-slate-100 rounded-full mb-3 overflow-hidden">
        <div class="h-full bg-blue-500 rounded-full transition-all duration-500"
          [style.width.%]="count > 0 ? ((pass + fail) / count) * 100 : 0"></div>
      </div>
      <div class="flex items-center gap-3 text-xs font-mono">
        <span class="flex items-center gap-1 text-green-600">
          <span class="w-2 h-2 rounded-full bg-green-500"></span>
          {{ pass }} pass
        </span>
        <span class="flex items-center gap-1 text-red-500">
          <span class="w-2 h-2 rounded-full bg-red-500"></span>
          {{ fail }} fail
        </span>
        <span class="flex items-center gap-1 text-slate-400">
          <span class="w-2 h-2 rounded-full bg-slate-300"></span>
          {{ count - pass - fail }} pending
        </span>
      </div>
    </a>
  `,
})
export class CategoryCardComponent {
  @Input() category!: AsvsCategory;
  @Input() categoryName!: string;
  @Input() count!: number;
  @Input() description = '';
  @Input() pass = 0;
  @Input() fail = 0;

  @Output() viewRequirements = new EventEmitter<AsvsCategory>();
  @Output() moreInfo = new EventEmitter<AsvsCategory>();
}