import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';

import { takeUntil, take } from 'rxjs/operators';

import { HeaderComponent } from '../../components/organisms/header/header.component';
import { CategoryGridComponent } from '../../components/organisms/category-grid/category-grid.component';
import { RequirementListComponent } from '../../components/organisms/requirement-list/requirement-list.component';

import { AsvsService } from '../../services/asvs';
import { ExportService } from '../../services/export';
import { AsvsCategory, AsvsData, EnhancedRequirement, VerificationLevel } from '../../models/asvs.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HeaderComponent, CategoryGridComponent, RequirementListComponent],
  template: `
    <app-header
      [totalRequirements]="totalRequirements"
      [selectedLevel]="selectedLevel"
      (search)="onSearch($event)"
      (levelFilterChange)="onLevelFilterChange($event)"
      (resetFilters)="onResetFilters()"
      (export)="onExport()"
    ></app-header>

    <main class="min-h-screen bg-slate-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <!-- Loading -->
        <div *ngIf="loading" class="flex items-center justify-center py-16">
          <svg class="w-10 h-10 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>

        <!-- Error -->
        <div *ngIf="error" class="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
          <p class="font-semibold text-red-800">Error Loading Data</p>
          <p class="text-sm text-red-600 mt-1">{{ error }}</p>
        </div>

        <ng-container *ngIf="!loading && !error">

          <!-- STATS ROW -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

            <!-- Score Card -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Global Compliance Score</div>
              <div class="flex items-center gap-4">
                <div class="relative w-16 h-16 flex-shrink-0">
                  <svg class="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#e2e8f0" stroke-width="6"/>
                    <circle cx="32" cy="32" r="26" fill="none"
                      [attr.stroke]="globalScore >= 80 ? '#16a34a' : globalScore >= 50 ? '#ea580c' : '#2563eb'"
                      stroke-width="6" stroke-linecap="round"
                      [attr.stroke-dasharray]="163"
                      [attr.stroke-dashoffset]="163 - (163 * globalScore / 100)"
                      style="transition: stroke-dashoffset 0.8s ease"
                    />
                  </svg>
                  <div class="absolute inset-0 flex items-center justify-center">
                    <span class="text-sm font-bold text-blue-600">{{ globalScore }}%</span>
                  </div>
                </div>
                <div>
                  <div class="text-sm font-bold text-slate-700">Security Posture</div>
                  <div class="text-xs text-slate-400 mt-0.5">{{ totalAssessed }} / {{ totalRequirements }} assessed</div>
                </div>
              </div>
            </div>

            <!-- Passed -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Passed</div>
              <div class="text-4xl font-bold text-green-600 font-mono mb-1">{{ totalPass }}</div>
              <div class="text-sm text-slate-500 mb-3">Requirements verified</div>
              <span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-green-50 text-green-600">
                ✓ Compliant
              </span>
            </div>

            <!-- Failed -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Failed</div>
              <div class="text-4xl font-bold text-red-500 font-mono mb-1">{{ totalFail }}</div>
              <div class="text-sm text-slate-500 mb-3">Need attention</div>
              <span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-red-50 text-red-500">
                ⚠ Action needed
              </span>
            </div>

            <!-- Total -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div class="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Total</div>
              <div class="text-4xl font-bold text-blue-600 font-mono mb-1">{{ totalRequirements }}</div>
              <div class="text-sm text-slate-500 mb-3">Requirements total</div>
              <span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600">
                14 categories
              </span>
            </div>

          </div>

          <!-- QUICK ACTIONS -->
          <div class="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6">
            <span class="text-sm font-semibold text-slate-500 mr-2">Quick Actions</span>
            <button *ngIf="totalFail > 0"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-purple-50 border border-purple-200 text-purple-600 hover:bg-purple-100 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
              </svg>
              AI Security Report ({{ totalFail }} fails)
            </button>
            <button *ngIf="totalFail > 0" (click)="exportFailsJson()"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-orange-50 border border-orange-200 text-orange-600 hover:bg-orange-100 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              Export Fails JSON
            </button>
            <button (click)="onExport()"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Export CSV
            </button>
          </div>

          <!-- SEARCH RESULTS -->
          <div *ngIf="searchTerm; else categoriesView">
            <div class="mb-6">
              <h2 class="text-xl font-bold text-slate-800 mb-1">Search Results</h2>
              <p class="text-sm text-slate-500">
                Found {{ filteredRequirements.length }} requirement<span *ngIf="filteredRequirements.length !== 1">s</span> for "<strong>{{ searchTerm }}</strong>"
              </p>
            </div>
            <app-requirement-list
              [requirements]="filteredRequirements"
              [totalCount]="totalRequirements"
            ></app-requirement-list>
          </div>

          <!-- CATEGORIES -->
          <ng-template #categoriesView>
            <app-category-grid
              [categories]="categoryList"
              [totalRequirements]="totalRequirements"
              (viewRequirements)="onViewCategory($event)"
              (moreInfo)="onCategoryInfo($event)"
            ></app-category-grid>
          </ng-template>

        </ng-container>
      </div>
    </main>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  loading = true;
  error: string | null = null;
  searchTerm = '';
  selectedLevel: VerificationLevel | null = null;
  totalRequirements = 0;
  categoryList: Array<{ category: AsvsCategory; name: string; count: number; description: string; pass: number; fail: number; }> = [];
  filteredRequirements: EnhancedRequirement[] = [];
  globalScore = 0;
  totalPass = 0;
  totalFail = 0;
  totalAssessed = 0;

  private destroy$ = new Subject<void>();
  private asvsService = inject(AsvsService);
  private exportService = inject(ExportService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

ngOnInit(): void {
  this.loadData();
  this.asvsService.getAssessments().pipe(takeUntil(this.destroy$)).subscribe(assessments => {
    const values = Object.values(assessments);
    this.totalPass = values.filter(a => a.status === 'pass').length;
    this.totalFail = values.filter(a => a.status === 'fail').length;
    this.totalAssessed = values.filter(a => a.status !== 'not-applicable').length;
    this.globalScore = this.totalAssessed > 0 ? Math.round((this.totalPass / this.totalAssessed) * 100) : 0;

    // Update pass/fail per category
    this.asvsService.getAsvsData().pipe(take(1)).subscribe(data => {
      this.categoryList = this.categoryList.map(cat => {
        const reqs: any[] = data?.[cat.category] || [];
        let pass = 0, fail = 0;
        for (const req of reqs) {
          const status = assessments[req['#']]?.status;
          if (status === 'pass') pass++;
          else if (status === 'fail') fail++;
        }
        return { ...cat, pass, fail };
      });
      this.cdr.detectChanges();
    });

    this.cdr.detectChanges();
  });
}

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  private loadData(): void {
    this.loading = true;
    this.asvsService.getAsvsData().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: AsvsData) => {
        this.totalRequirements = 0;
        this.categoryList = [];
        const categoryDescriptions: Record<AsvsCategory, string> = {
          'Architecture': 'System design and architectural security controls',
          'Authentication': 'User identity verification and credential management',
          'Session Management': 'User session handling and token management',
          'Access Control': 'Authorization and permission management',
          'Input Validation': 'Data validation and sanitization',
          'Cryptography at Rest': 'Data encryption and protection',
          'Error Handling and Logging': 'Error handling and security logging',
          'Data Protection': 'Personal and sensitive data protection',
          'Communication Security': 'Secure transport and communication',
          'Malicious Code': 'Software supply chain and dependency security',
          'Business Logic': 'Business process security',
          'Files and Resources': 'File upload and resource management',
          'API and Web Service': 'API security',
          'Configuration': 'Secure configuration management',
        };
        const categories = Object.keys(data).filter((k) => k !== 'ASVS Results') as AsvsCategory[];
        for (const category of categories) {
          const count = data[category].length;
          this.totalRequirements += count;
          this.categoryList.push({ category, name: category, count, description: categoryDescriptions[category] || 'ASVS verification requirements', pass: 0, fail: 0 });
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.error = 'Failed to load ASVS data.'; this.loading = false; this.cdr.detectChanges(); }
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    if (term.trim()) {
      this.asvsService.searchRequirements(term).pipe(takeUntil(this.destroy$)).subscribe(results => { this.filteredRequirements = results; });
    }
  }

  onLevelFilterChange(level: VerificationLevel | null): void {
    this.selectedLevel = level;
    if (this.searchTerm && level) {
      this.asvsService.filterRequirements({ searchTerm: this.searchTerm, level }).pipe(takeUntil(this.destroy$)).subscribe(results => { this.filteredRequirements = results; });
    }
  }

  onResetFilters(): void { this.searchTerm = ''; this.selectedLevel = null; this.filteredRequirements = []; }
  onExport(): void { this.exportService.exportToCsv(); }
  onViewCategory(category: AsvsCategory): void { this.router.navigate(['/category', category]); }
  onCategoryInfo(category: AsvsCategory): void { this.router.navigate(['/category', category]); }
  exportFailsJson(): void { this.exportService.exportFailsToJson(); }
}