import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Star, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface PendingReviewItem {
  id: number;
  product_name: string;
  product_sku: string;
  order_number: string;
}

interface ReviewCreateProps {
  pendingReviewItems: PendingReviewItem[];
}

export default function ReviewCreate({ pendingReviewItems }: ReviewCreateProps) {
  const csrfToken = typeof document !== 'undefined'
    ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? ''
    : '';

  return (
    <>
      <Head title="Kritik & Saran" />

      <div className="flex flex-col gap-6 p-6 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
              <Star className="h-6 w-6 text-amber-500" />
              Kritik & Saran
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Sampaikan pendapat Anda tentang produk yang sudah dibeli. Masukan ini membantu kami meningkatkan kualitas dan layanan.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </Link>
        </div>

        <Card className="border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-bold">Formulir Kritik & Saran</CardTitle>
            <CardDescription className="text-xs">Pilih produk yang ingin Anda nilai dan tulis komentarnya.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingReviewItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                <p className="mb-3">Saat ini tidak ada produk yang tersedia untuk diberikan kritik atau saran.</p>
                <p>
                  Silakan kunjungi <Link href="/orders" className="font-semibold text-primary hover:underline">halaman pesanan</Link> untuk melihat status pesanan Anda.
                </p>
              </div>
            ) : (
              <form action="/reviews" method="POST" className="space-y-6">
                <input type="hidden" name="_token" value={csrfToken} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="order_item_id">Pilih Produk</Label>
                    <select
                      id="order_item_id"
                      name="order_item_id"
                      defaultValue={pendingReviewItems[0]?.id}
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-primary focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                    >
                      {pendingReviewItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.product_name} ({item.product_sku}) — {item.order_number}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rating">Rating</Label>
                    <select
                      id="rating"
                      name="rating"
                      defaultValue="5"
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-primary focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} bintang
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment">Komentar</Label>
                  <Textarea
                    id="comment"
                    name="comment"
                    defaultValue=""
                    rows={5}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-primary focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  />
                </div>

                <Button type="submit" className="w-full bg-primary text-primary-foreground text-sm font-semibold">
                  Kirim Kritik & Saran
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

ReviewCreate.layout = {
  breadcrumbs: [
    {
      title: 'Dashboard',
      href: '/dashboard',
    },
    {
      title: 'Kritik & Saran',
      href: '/reviews/create',
    },
  ],
};
