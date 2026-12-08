'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Users,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RiskBadge, PredictionBadge } from '@/components/shared/risk-badge';
import { PageHeader } from '@/components/layout/page-header';
import { patients } from '@/lib/data/patients';
import { usePredictions } from '@/hooks/use-predictions';
import type { RiskLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;

export default function PatientHistoryPage() {
  const { predictions } = usePredictions();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [search, setSearch] = useState(queryParam);
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [predFilter, setPredFilter] = useState<'All' | 'Diabetic' | 'Non-Diabetic'>('All');
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (queryParam) {
      setSearch(queryParam);
      setPage(0);
    }
  }, [queryParam]);

  // Merge stored predictions as patient records with static ones
  const allPatients = useMemo(() => {
    const fromPredictions = predictions.map((p) => ({
      id: p.patientId,
      name: p.patientName || `Patient (${p.patientId})`,
      age: p.input?.age ?? 45,
      gender: p.input?.gender || 'N/A',
      pregnancies: p.input?.pregnancies ?? 0,
      glucose: p.input?.blood_glucose_level ?? p.input?.glucose ?? 110,
      bloodPressure: p.input?.bloodPressure ?? 75,
      skinThickness: p.input?.skinThickness ?? 20,
      insulin: p.input?.insulin ?? 80,
      bmi: p.input?.bmi ?? 24.5,
      diabetesPedigreeFunction: p.input?.diabetesPedigreeFunction ?? 0.3,
      prediction: (p.prediction === 'Diabetic' || (p.prediction as any) === 1) ? 'Diabetic' as const : 'Non-Diabetic' as const,
      riskScore: p.riskScore,
      riskLevel: p.riskLevel,
      modelConfidence: p.modelConfidence,
      date: p.timestamp ? p.timestamp.split('T')[0] : '2026-08-30',
    }));
    return [...fromPredictions, ...patients];
  }, [predictions]);

  const filtered = useMemo(() => {
    return allPatients.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase());
      const matchesRisk = riskFilter === 'All' || p.riskLevel === riskFilter;
      const matchesPred = predFilter === 'All' || p.prediction === predFilter;
      return matchesSearch && matchesRisk && matchesPred;
    });
  }, [allPatients, search, riskFilter, predFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(0, totalPages - 1));
  const pageData = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const resetFilters = () => {
    setSearch('');
    setRiskFilter('All');
    setPredFilter('All');
    setPage(0);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Patient History"
        description="Search and review patient records and prediction history"
      >
        <Link href="/prediction">
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            New Prediction
          </Button>
        </Link>
      </PageHeader>

      {/* Filters */}
      <Card className="mb-6 border-border shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient name or ID..."
                className="pl-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Risk:</span>
              {(['All', 'Low', 'Medium', 'High'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRiskFilter(r);
                    setPage(0);
                  }}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    riskFilter === r
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-accent'
                  )}
                >
                  {r === 'All' ? 'All' : r}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Prediction:</span>
              {(['All', 'Diabetic', 'Non-Diabetic'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setPredFilter(p);
                    setPage(0);
                  }}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    predFilter === p
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-accent'
                  )}
                >
                  {p === 'All' ? 'All' : p === 'Diabetic' ? 'Diabetic' : 'Non-Diab.'}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Patient Records</CardTitle>
              <CardDescription>
                {filtered.length} {filtered.length === 1 ? 'record' : 'records'} found
              </CardDescription>
            </div>
            {(search || riskFilter !== 'All' || predFilter !== 'All') && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {pageData.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No patients found</p>
              <p className="text-xs text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Patient ID</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Age</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Glucose</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">BMI</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Prediction</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Risk Level</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageData.map((p) => (
                      <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 font-medium">
                          <Link href={`/patients/${p.id}`} className="text-primary hover:underline font-mono">
                            {p.id}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/patients/${p.id}`} className="flex items-center gap-2 group">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                              <UserCircle className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-medium text-foreground group-hover:text-primary transition-colors">{p.name}</span>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{p.age}</td>
                        <td className="px-4 py-3 text-muted-foreground">{p.glucose}</td>
                        <td className="px-4 py-3 text-muted-foreground">{p.bmi}</td>
                        <td className="px-4 py-3"><PredictionBadge prediction={p.prediction} /></td>
                        <td className="px-4 py-3"><RiskBadge level={p.riskLevel} /></td>
                        <td className="px-4 py-3 text-muted-foreground">{p.date}</td>
                        <td className="px-4 py-3">
                          <Link href={`/patients/${p.id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Page {currentPage + 1} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={currentPage === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      disabled={currentPage >= totalPages - 1}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
