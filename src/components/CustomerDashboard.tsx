import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  IndianRupee,
  Mic,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import {
  formatReadableDate,
  formatRupees,
  getTranslations,
} from '../i18n/translations.ts';
import type {
  ActiveLanguage,
  CustomerSummary,
  DiaryState,
  PaymentTransaction,
  WorkEntry,
  WorkStatus,
} from '../types.ts';
import { DiaryScreen } from './DiaryScreen.tsx';

interface CustomerDashboardProps {
  language: ActiveLanguage;
  diary: DiaryState;
  initialSubView?: 'customers' | 'work' | 'payments';
  onStartAddPayment: (entry: WorkEntry) => void;
  onOpenVoiceOrder: () => void;
}

function getCustomerStatusBadge(status: WorkStatus, t: ReturnType<typeof getTranslations>) {
  if (status === 'PAID') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF8F2] text-[#14532D] text-xs font-bold">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{t.statusPaid}</span>
      </span>
    );
  }
  if (status === 'PARTIALLY_PAID') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F0FA] text-[#4A1D6B] text-xs font-bold">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{t.statusPartiallyPaid}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF6E2] text-[#734A00] text-xs font-bold">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{t.statusNotPaid}</span>
    </span>
  );
}

function buildCustomerSummaries(
  entries: WorkEntry[],
  payments: PaymentTransaction[],
): CustomerSummary[] {
  const map = new Map<
    string,
    {
      customerId: string;
      customerName: string;
      totalAgreed: number;
      totalReceived: number;
      totalPending: number;
      orders: WorkEntry[];
      payments: PaymentTransaction[];
      lastOrderDate: string;
    }
  >();

  for (const entry of entries) {
    const key =
      entry.customerId || entry.customerName.trim().toLowerCase().replace(/\s+/g, ' ');
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        customerId: key,
        customerName: entry.customerName,
        totalAgreed: entry.totalAgreedAmount,
        totalReceived: entry.amountReceived,
        totalPending: entry.pendingAmount,
        orders: [entry],
        payments: [],
        lastOrderDate: entry.workDate,
      });
    } else {
      existing.totalAgreed += entry.totalAgreedAmount;
      existing.totalReceived += entry.amountReceived;
      existing.totalPending += entry.pendingAmount;
      existing.orders.push(entry);
      if (entry.workDate > existing.lastOrderDate) {
        existing.lastOrderDate = entry.workDate;
      }
    }
  }

  for (const payment of payments) {
    const key =
      payment.customerId || payment.customerName.trim().toLowerCase().replace(/\s+/g, ' ');
    const bucket = map.get(key);
    if (bucket) {
      bucket.payments.push(payment);
    }
  }

  const summaries: CustomerSummary[] = [];
  for (const item of map.values()) {
    const totalAgreed = Math.round(item.totalAgreed * 100) / 100;
    const totalReceived = Math.round(item.totalReceived * 100) / 100;
    const totalPending = Math.round(item.totalPending * 100) / 100;
    let status: WorkStatus = 'PENDING';
    if (totalPending <= 0 && totalAgreed > 0) {
      status = 'PAID';
    } else if (totalReceived > 0) {
      status = 'PARTIALLY_PAID';
    }

    summaries.push({
      customerId: item.customerId,
      customerName: item.customerName,
      totalAgreed,
      totalReceived,
      totalPending,
      status,
      orderCount: item.orders.length,
      lastOrderDate: item.lastOrderDate,
      orders: item.orders,
      payments: item.payments,
    });
  }

  return summaries.sort((a, b) => b.lastOrderDate.localeCompare(a.lastOrderDate));
}

export function CustomerDashboard({
  language,
  diary,
  initialSubView = 'customers',
  onStartAddPayment,
  onOpenVoiceOrder,
}: CustomerDashboardProps) {
  const t = getTranslations(language);
  const [subView, setSubView] = useState<'customers' | 'diary'>(
    initialSubView === 'customers' ? 'customers' : 'diary',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | WorkStatus>('ALL');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const customers = useMemo(
    () => buildCustomerSummaries(diary.entries, diary.payments),
    [diary.entries, diary.payments],
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (q && !c.customerName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [customers, searchQuery, statusFilter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.customerId === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  // Individual Customer Ledger View
  if (subView === 'customers' && selectedCustomer) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedCustomerId(null)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToCustomersBtn}</span>
          </button>

          {getCustomerStatusBadge(selectedCustomer.status, t)}
        </div>

        {/* Customer Ledger Summary Card */}
        <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6A5B7A]">
                {t.customerLedgerTitle}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1F122B] mt-0.5">
                {selectedCustomer.customerName}
              </h1>
              <p className="text-sm text-[#5C4E69] mt-1">
                {selectedCustomer.orderCount} {t.ordersCountLabel} · {t.lastOrderLabel}:{' '}
                {formatReadableDate(selectedCustomer.lastOrderDate, language)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#F0EBF5]">
            <div className="rounded-2xl bg-[#FAF8F5] p-3.5">
              <p className="text-xs font-medium text-[#6A5B7A]">{t.totalAgreedLabel}</p>
              <p className="mt-1 text-lg sm:text-xl font-bold text-[#1F122B] tabular-nums">
                {formatRupees(selectedCustomer.totalAgreed)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#EEF8F2] p-3.5">
              <p className="text-xs font-medium text-[#19643A]">{t.totalReceivedLabel}</p>
              <p className="mt-1 text-lg sm:text-xl font-bold text-[#14532D] tabular-nums">
                {formatRupees(selectedCustomer.totalReceived)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FDF6E2] p-3.5">
              <p className="text-xs font-medium text-[#734A00]">{t.totalPendingLabel}</p>
              <p className="mt-1 text-lg sm:text-xl font-bold text-[#5C3A00] tabular-nums">
                {formatRupees(selectedCustomer.totalPending)}
              </p>
            </div>
          </div>
        </section>

        {/* Customer Orders List */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#1F122B]">{t.customerOrdersTitle}</h2>
          <div className="space-y-3">
            {selectedCustomer.orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-base sm:text-lg font-bold text-[#1F122B]">
                      {order.workDescription}
                      {order.quantity ? ` (${order.quantity})` : ''}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6A5B7A]">
                      <span>{formatReadableDate(order.workDate, language)}</span>
                      <span aria-hidden="true">·</span>
                      {getCustomerStatusBadge(order.status, t)}
                    </div>
                  </div>

                  {order.pendingAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => onStartAddPayment(order)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.addPaymentBtn}</span>
                    </button>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0EBF5] grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-[#6A5B7A]">{t.totalAmountLabel}</p>
                    <p className="font-bold text-[#1F122B] tabular-nums">
                      {formatRupees(order.totalAgreedAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#19643A]">{t.moneyReceivedLabel}</p>
                    <p className="font-bold text-[#14532D] tabular-nums">
                      {formatRupees(order.amountReceived)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
                    <p className="font-bold text-[#5C3A00] tabular-nums">
                      {formatRupees(order.pendingAmount)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Customer Complete Payment History */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#1F122B]">{t.customerPaymentsHistoryTitle}</h2>
          {selectedCustomer.payments.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E6DFEE] p-5 text-sm text-[#6A5B7A]">
              {t.noMatchingRecords}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E6DFEE] divide-y divide-[#F0EBF5]">
              {selectedCustomer.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#EEF8F2] text-[#14532D] flex items-center justify-center shrink-0">
                      <IndianRupee className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#1F122B] truncate">
                        {payment.workDescription}
                      </p>
                      <p className="text-xs text-[#6A5B7A]">
                        {payment.type === 'INITIAL_ADVANCE'
                          ? t.initialAdvanceLabel
                          : t.additionalPaymentTypeLabel}{' '}
                        · {formatReadableDate(payment.paidAt, language)}
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-[#14532D] tabular-nums shrink-0">
                    +{formatRupees(payment.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Sub-view Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F122B]">{t.customerDashboardTitle}</h1>
          <p className="text-sm text-[#5C4E69] mt-0.5">{t.customerDashboardSubtitle}</p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFE9F5] rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setSubView('customers')}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              subView === 'customers'
                ? 'bg-white text-[#4A1D6B] shadow-xs'
                : 'text-[#5C4E69] hover:text-[#1F122B]'
            }`}
          >
            {t.navCustomers}
          </button>
          <button
            type="button"
            onClick={() => setSubView('diary')}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              subView === 'diary'
                ? 'bg-white text-[#4A1D6B] shadow-xs'
                : 'text-[#5C4E69] hover:text-[#1F122B]'
            }`}
          >
            {t.navDiary}
          </button>
        </div>
      </div>

      {/* 4 Customer Management KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-[#4A1D6B] text-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-medium text-[#EADCF8]">
              {t.totalCustomersLabel}
            </p>
            <Users className="w-4 h-4 text-[#F5B700]" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums">
            {diary.totals.customerCount}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-medium text-[#5C4E69]">{t.totalAgreedLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1F122B] tabular-nums">
            {formatRupees(diary.totals.totalAgreed)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-medium text-[#19643A]">{t.totalReceivedLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
            {formatRupees(diary.totals.totalReceived)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-medium text-[#734A00]">{t.totalPendingLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#5C3A00] tabular-nums">
            {formatRupees(diary.totals.totalPending)}
          </p>
        </div>
      </section>

      {subView === 'diary' ? (
        <DiaryScreen
          language={language}
          entries={diary.entries}
          payments={diary.payments}
          initialTab={initialSubView === 'payments' ? 'payments' : 'work'}
          onStartAddPayment={onStartAddPayment}
          onOpenVoice={onOpenVoiceOrder}
        />
      ) : (
        <>
          {/* Search + Payment Status Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6A5B7A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.customerSearchPlaceholder}
                className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#DFD5EB] text-sm sm:text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {(
                [
                  { id: 'ALL', label: t.filterAll },
                  { id: 'PAID', label: t.statusPaid },
                  { id: 'PARTIALLY_PAID', label: t.filterPartiallyPaid },
                  { id: 'PENDING', label: t.statusNotPaid },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setStatusFilter(btn.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    statusFilter === btn.id
                      ? 'bg-[#4A1D6B] text-white border-[#4A1D6B]'
                      : 'bg-white text-[#4B3F59] border-[#DFD5EB] hover:border-[#4A1D6B]'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Separate Customer Cards */}
          {filteredCustomers.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E6DFEE] p-8 text-center space-y-4">
              <p className="text-base font-semibold text-[#4B3F59]">
                {customers.length === 0 ? t.emptyDiaryTitle : t.noCustomersFound}
              </p>
              {customers.length === 0 && (
                <button
                  type="button"
                  onClick={onOpenVoiceOrder}
                  className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>{t.emptyDiaryAction}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredCustomers.map((customer) => (
                <button
                  key={customer.customerId}
                  type="button"
                  onClick={() => setSelectedCustomerId(customer.customerId)}
                  className="w-full text-left rounded-2xl bg-white border border-[#E6DFEE] hover:border-[#4A1D6B] p-4 sm:p-5 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-bold text-[#1F122B] truncate">
                          {customer.customerName}
                        </p>
                        {getCustomerStatusBadge(customer.status, t)}
                      </div>
                      <p className="text-xs text-[#6A5B7A] mt-1">
                        {customer.orderCount} {t.ordersCountLabel} · {t.lastOrderLabel}:{' '}
                        {formatReadableDate(customer.lastOrderDate, language)}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#8A7A99] shrink-0 mt-1" />
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0EBF5] grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-[#6A5B7A]">{t.totalAmountLabel}</p>
                      <p className="font-bold text-[#1F122B] tabular-nums">
                        {formatRupees(customer.totalAgreed)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#19643A]">{t.moneyReceivedLabel}</p>
                      <p className="font-bold text-[#14532D] tabular-nums">
                        {formatRupees(customer.totalReceived)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
                      <p className="font-bold text-[#5C3A00] tabular-nums">
                        {formatRupees(customer.totalPending)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
