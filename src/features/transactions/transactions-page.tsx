"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  endOfDay,
  format,
  parseISO,
  startOfDay,
  subMonths,
} from "date-fns";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Download,
  Eye,
  FileText,
  FilterX,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/finance/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Field, Select } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { CategoryIcon } from "@/components/finance/icons";
import { Money, useMoney } from "@/components/finance/money";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  expensesIn,
  incomeIn,
  monthRange,
  monthlyFlow,
  percentChange,
} from "@/lib/selectors";
import {
  CSV_TEMPLATE,
  parseTransactionCsv,
  transactionsToCsv,
  type CsvImportResult,
} from "@/lib/csv";
import { CATEGORIES } from "@/lib/categories";
import { downloadFile, cn } from "@/lib/utils";
import type { Transaction } from "@/lib/types";
import { TransactionForm } from "./transaction-form";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/[0.06] py-2.5 last:border-0">
      <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</span>
      <span className="text-right text-[11px] font-semibold text-ink">{children}</span>
    </div>
  );
}

export function TransactionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const transactions = useFinanceStore((state) => state.transactions);
  const accounts = useFinanceStore((state) => state.accounts);
  const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);
  const bulkDelete = useFinanceStore((state) => state.bulkDeleteTransactions);
  const bulkCategorize = useFinanceStore((state) => state.bulkCategorizeTransactions);
  const importTransactions = useFinanceStore((state) => state.importTransactions);
  const recordActivity = useFinanceStore((state) => state.recordActivity);

  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [accountId, setAccountId] = useState("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importResult, setImportResult] = useState<CsvImportResult | null>(null);
  const [fileName, setFileName] = useState("");

  const formatDate = useDateFormatter();
  const money = useMoney();

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setQuery(q);
    const typeParam = searchParams.get("type");
    if (typeParam) setType(typeParam);
    if (searchParams.get("new")) {
      setEditing(null);
      setFormOpen(true);
    }
    const editId = searchParams.get("edit");
    if (editId) {
      const found = useFinanceStore.getState().transactions.find((item) => item.id === editId);
      if (found) {
        setEditing(found);
        setFormOpen(true);
      }
    }
    if (q || typeParam || searchParams.get("new") || editId) {
      router.replace("/transactions");
    }
  }, [searchParams, router]);

  const currentRange = monthRange(new Date());
  const previousRange = monthRange(subMonths(new Date(), 1));
  const income = incomeIn(transactions, currentRange);
  const previousIncome = incomeIn(transactions, previousRange);
  const expenses = expensesIn(transactions, currentRange);
  const previousExpenses = expensesIn(transactions, previousRange);
  const net = income - expenses;
  const previousNet = previousIncome - previousExpenses;
  const pending = transactions.filter((transaction) => transaction.status === "pending").length;
  const flow = monthlyFlow(transactions, 6);

  const advancedCount =
    (accountId !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (from ? 1 : 0) +
    (to ? 1 : 0) +
    (minAmount ? 1 : 0) +
    (maxAmount ? 1 : 0);
  const hasFilters = Boolean(query) || type !== "all" || advancedCount > 0;

  const resetFilters = () => {
    setQuery("");
    setType("all");
    setAccountId("all");
    setCategory("all");
    setStatus("all");
    setFrom("");
    setTo("");
    setMinAmount("");
    setMaxAmount("");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const fromDate = from ? startOfDay(parseISO(from)) : null;
    const toDate = to ? endOfDay(parseISO(to)) : null;
    const min = minAmount ? Number(minAmount) : null;
    const max = maxAmount ? Number(maxAmount) : null;

    return transactions
      .filter((transaction) => {
        if (type !== "all" && transaction.type !== type) return false;
        if (
          accountId !== "all" &&
          transaction.accountId !== accountId &&
          transaction.toAccountId !== accountId
        )
          return false;
        if (category !== "all" && transaction.category !== category) return false;
        if (status !== "all" && transaction.status !== status) return false;
        const date = parseISO(transaction.date);
        if (fromDate && date < fromDate) return false;
        if (toDate && date > toDate) return false;
        if (min !== null && transaction.amount < min) return false;
        if (max !== null && transaction.amount > max) return false;
        if (q) {
          const account = accounts.find((item) => item.id === transaction.accountId);
          const haystack = [
            transaction.description,
            transaction.merchant ?? "",
            transaction.category,
            transaction.subcategory ?? "",
            account?.name ?? "",
            String(transaction.amount),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, accounts, query, type, accountId, category, status, from, to, minAmount, maxAmount]);

  const accountName = (id?: string) =>
    accounts.find((account) => account.id === id)?.name ?? "Account";

  const exportSet = selected.length
    ? transactions.filter((transaction) => selected.includes(transaction.id))
    : filtered;

  const exportCsv = () => {
    if (exportSet.length === 0) {
      toast.warning("Nothing to export", "Adjust your filters or select some transactions.");
      return;
    }
    downloadFile(
      `finora-transactions-${format(new Date(), "yyyy-MM-dd")}.csv`,
      transactionsToCsv(exportSet, accounts),
      "text/csv",
    );
    recordActivity("exported", "Transactions", `Exported ${exportSet.length} transactions`);
    toast.success("CSV exported", `${exportSet.length} transactions downloaded.`);
  };

  const exportPdf = () => {
    recordActivity("exported", "Transactions", "Printed a transaction report");
    toast.info("Opening print view", "Choose “Save as PDF” in the print dialog.");
    window.setTimeout(() => window.print(), 250);
  };

  const columns: DataTableColumn<Transaction>[] = [
    {
      id: "date",
      header: "Date",
      sortValue: (transaction) => new Date(transaction.date).getTime(),
      cell: (transaction) => (
        <span className="whitespace-nowrap text-[10px] font-semibold text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      id: "description",
      header: "Transaction",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-ink">{transaction.description}</p>
            <p className="truncate text-[9px] font-medium text-muted">
              {transaction.merchant ?? transaction.category}
              {transaction.subcategory ? ` · ${transaction.subcategory}` : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortValue: (transaction) => transaction.category,
      cell: (transaction) => (
        <span className="text-[10px] font-semibold text-ink/70">{transaction.category}</span>
      ),
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
    },
    {
      id: "account",
      header: "Account",
      sortValue: (transaction) => accountName(transaction.accountId),
      cell: (transaction) => (
        <span className="whitespace-nowrap text-[10px] font-medium text-muted">
          {accountName(transaction.accountId)}
        </span>
      ),
      headerClassName: "hidden xl:table-cell",
      className: "hidden xl:table-cell",
    },
    {
      id: "status",
      header: "Status",
      sortValue: (transaction) => transaction.status,
      cell: (transaction) => (
        <Badge variant={transaction.status === "cleared" ? "positive" : "warning"} dot>
          {transaction.status}
        </Badge>
      ),
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      sortValue: (transaction) => transaction.amount,
      cell: (transaction) => (
        <Money
          value={
            transaction.type === "income"
              ? transaction.amount
              : -transaction.amount
          }
          signed={transaction.type === "income"}
          className={cn(
            "whitespace-nowrap text-[11px] font-extrabold",
            transaction.type === "income" && "text-positive",
            transaction.type === "transfer" && "text-muted",
          )}
        />
      ),
    },
    {
      id: "actions",
      header: "",
      cell: (transaction) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Dropdown
            label={`Actions for ${transaction.description}`}
            trigger={<MoreHorizontal className="h-3.5 w-3.5" />}
            triggerClassName="h-7 w-7 text-muted hover:bg-ink/5 hover:text-ink"
            contentClassName="w-44"
          >
            <DropdownItem icon={Eye} onSelect={() => setDetail(transaction)}>
              View details
            </DropdownItem>
            <DropdownItem
              icon={Pencil}
              onSelect={() => {
                setEditing(transaction);
                setFormOpen(true);
              }}
            >
              Edit
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(transaction)}>
              Delete
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Every money movement in one place. Search, filter, categorize and reconcile."
        breadcrumbs={[{ label: "Transactions" }]}
        actions={
          <>
            <Button variant="soft" size="md" onClick={() => setImportOpen(true)} className="gap-1.5">
              <Upload className="h-4 w-4" /> Import CSV
            </Button>
            <Dropdown
              label="Export transactions"
              trigger={
                <>
                  <Download className="h-3.5 w-3.5" /> Export
                </>
              }
              triggerClassName="h-11 gap-1.5 rounded-full border border-ink/15 px-4 text-sm font-bold text-ink transition hover:bg-ink/[0.03]"
              contentClassName="w-52"
            >
              <DropdownItem icon={FileText} onSelect={exportCsv}>
                Export CSV ({exportSet.length})
              </DropdownItem>
              <DropdownItem icon={FileText} onSelect={exportPdf}>
                Export PDF / Print
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem icon={Upload} onSelect={() => setImportOpen(true)}>
                Import CSV
              </DropdownItem>
            </Dropdown>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" /> Add transaction
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Income this month"
          value={<Money value={income} />}
          change={percentChange(income, previousIncome)}
          icon={ArrowDownLeft}
          spark={flow.map((item) => item.income)}
        />
        <StatCard
          label="Expenses this month"
          value={<Money value={expenses} />}
          change={percentChange(expenses, previousExpenses)}
          icon={ArrowUpRight}
          spark={flow.map((item) => item.expenses)}
          sparkColor="var(--sand)"
        />
        <StatCard
          label="Net cash flow"
          value={<Money value={net} signed colored />}
          change={percentChange(net, previousNet)}
          icon={Wallet}
          spark={flow.map((item) => item.net)}
        />
        <StatCard
          label="Pending items"
          value={pending}
          hint={`${transactions.length} transactions in total`}
          icon={Clock}
          accent="rgb(var(--sand))"
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(transaction) => transaction.id}
        initialSort={{ id: "date", direction: "desc" }}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        onRowClick={(transaction) => setDetail(transaction)}
        pageSize={10}
        emptyTitle="No transactions match"
        emptyDescription="Try clearing filters, or add a new transaction."
        emptyAction={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> Add transaction
          </Button>
        }
        toolbar={
          <div className="space-y-2.5">
            <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative min-w-[170px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search transactions…"
                    className="h-9 rounded-full pl-9 text-xs"
                    aria-label="Search transactions"
                  />
                </div>
                <Tabs
                  items={[
                    { value: "all", label: "All" },
                    { value: "income", label: "Income" },
                    { value: "expense", label: "Expenses" },
                    { value: "transfer", label: "Transfers" },
                  ]}
                  value={type}
                  onValueChange={setType}
                  size="sm"
                />
                <Button
                  variant={advancedCount > 0 ? "accent" : "outline"}
                  size="sm"
                  onClick={() => setAdvancedOpen(true)}
                  className="gap-1.5"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters
                  {advancedCount > 0 ? (
                    <span className="rounded-full bg-[#14201A] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      {advancedCount}
                    </span>
                  ) : null}
                </Button>
                {hasFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-muted transition hover:text-ink"
                  >
                    <FilterX className="h-3.5 w-3.5" /> Clear
                  </button>
                ) : null}
              </div>
              <p className="shrink-0 text-[10px] font-medium text-muted">
                {filtered.length} of {transactions.length} transactions
              </p>
            </div>

            {selected.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-accent/15 px-3 py-2">
                <span className="text-[10px] font-bold text-ink">
                  {selected.length} selected
                </span>
                <Dropdown
                  label="Categorize selected"
                  trigger={<>Categorize</>}
                  triggerClassName="h-7 rounded-full bg-surface px-2.5 text-[10px] font-bold text-ink shadow-sm"
                  contentClassName="max-h-64 w-48 overflow-y-auto"
                >
                  <DropdownLabel>Apply category</DropdownLabel>
                  {CATEGORIES.map((item) => (
                    <DropdownItem
                      key={item.name}
                      onSelect={() => {
                        bulkCategorize(selected, item.name);
                        toast.success(
                          "Transactions categorized",
                          `${selected.length} transactions set to ${item.name}.`,
                        );
                        setSelected([]);
                      }}
                    >
                      {item.name}
                    </DropdownItem>
                  ))}
                </Dropdown>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="rounded-full bg-surface px-2.5 py-1.5 text-[10px] font-bold text-ink shadow-sm transition hover:bg-surface-2"
                >
                  Export selected
                </button>
                <button
                  type="button"
                  onClick={() => setBulkDeleteOpen(true)}
                  className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-negative transition hover:bg-negative/10"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  aria-label="Clear selection"
                  className="ml-auto rounded-full p-1 text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
          </div>
        }
      />

      <Modal
        open={advancedOpen}
        onClose={() => setAdvancedOpen(false)}
        title="Advanced filters"
        description="Narrow the ledger by account, category, status, date or amount."
        footer={
          <>
            <Button variant="soft" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
            <Button size="sm" onClick={() => setAdvancedOpen(false)}>
              Show {filtered.length} results
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Account">
            <Select value={accountId} onChange={(event) => setAccountId(event.target.value)}>
              <option value="all">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Category">
            <Select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">Any status</option>
              <option value="cleared">Cleared</option>
              <option value="pending">Pending</option>
            </Select>
          </Field>
          <Field label="Amount range">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="0"
                placeholder="Min"
                value={minAmount}
                onChange={(event) => setMinAmount(event.target.value)}
              />
              <span className="text-xs text-muted">to</span>
              <Input
                type="number"
                min="0"
                placeholder="Max"
                value={maxAmount}
                onChange={(event) => setMaxAmount(event.target.value)}
              />
            </div>
          </Field>
          <Field label="From date">
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </Field>
          <Field label="To date">
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </Field>
        </div>
      </Modal>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit transaction" : "Add transaction"}
        description={
          editing
            ? "Changes update balances, budgets and reports instantly."
            : "Record income, spending or a transfer between accounts."
        }
        width="md"
      >
        <TransactionForm
          key={editing?.id ?? "new"}
          transaction={editing}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Transaction details"
        description={detail?.merchant ?? detail?.description}
        footer={
          detail ? (
            <>
              <Button variant="soft" size="sm" onClick={() => setDeleteTarget(detail)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditing(detail);
                  setDetail(null);
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit transaction
              </Button>
            </>
          ) : null
        }
      >
        {detail ? (
          <div>
            <div className="flex flex-col items-center rounded-3xl bg-surface-2 py-6">
              <CategoryIcon category={detail.category} size="lg" />
              <p className="mt-3 text-2xl font-extrabold tracking-tightest text-ink">
                <Money
                  value={detail.type === "income" ? detail.amount : -detail.amount}
                  signed={detail.type === "income"}
                />
              </p>
              <p className="mt-1 text-xs font-medium text-muted">{detail.description}</p>
              <div className="mt-3 flex items-center gap-1.5">
                <Badge variant="accent">{detail.type}</Badge>
                <Badge variant={detail.status === "cleared" ? "positive" : "warning"}>
                  {detail.status}
                </Badge>
              </div>
            </div>
            <div className="mt-4">
              <DetailRow label="Date">{formatDate(detail.date)}</DetailRow>
              <DetailRow label="Category">
                {detail.category}
                {detail.subcategory ? ` · ${detail.subcategory}` : ""}
              </DetailRow>
              <DetailRow label="Account">{accountName(detail.accountId)}</DetailRow>
              {detail.toAccountId ? (
                <DetailRow label="To account">{accountName(detail.toAccountId)}</DetailRow>
              ) : null}
              <DetailRow label="Amount">{money(detail.amount)}</DetailRow>
              <DetailRow label="Status">{detail.status}</DetailRow>
              {detail.merchant ? <DetailRow label="Merchant">{detail.merchant}</DetailRow> : null}
              {detail.recurring ? <DetailRow label="Recurring">Yes</DetailRow> : null}
              {detail.notes ? <DetailRow label="Notes">{detail.notes}</DetailRow> : null}
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this transaction?"
        description="Account balances, budgets and analytics will be recalculated immediately."
        confirmLabel="Delete transaction"
        onConfirm={() => {
          if (deleteTarget) {
            deleteTransaction(deleteTarget.id);
            toast.success("Transaction deleted", "Balances and reports were updated.");
            if (detail?.id === deleteTarget.id) setDetail(null);
            setDeleteTarget(null);
          }
        }}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={`Delete ${selected.length} transactions?`}
        description="This removes every selected transaction and recalculates your balances. It can't be undone."
        confirmLabel="Delete selected"
        onConfirm={() => {
          bulkDelete(selected);
          toast.success("Transactions deleted", `${selected.length} records were removed.`);
          setSelected([]);
        }}
      />

      <Modal
        open={importOpen}
        onClose={() => {
          setImportOpen(false);
          setImportResult(null);
          setFileName("");
        }}
        title="Import transactions from CSV"
        description="Upload a CSV with Date, Description, Amount and Type columns. Account names must match your accounts."
        size="lg"
        footer={
          <>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                setImportOpen(false);
                setImportResult(null);
                setFileName("");
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!importResult || importResult.rows.length === 0}
              onClick={() => {
                if (!importResult) return;
                const count = importTransactions(importResult.rows);
                toast.success("CSV imported", `${count} transactions added to your ledger.`);
                setImportOpen(false);
                setImportResult(null);
                setFileName("");
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              Import {importResult?.rows.length ?? 0} transactions
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-surface-2/60 px-4 py-8 text-center transition hover:border-accent-strong/50 hover:bg-accent/[0.04]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent-strong dark:text-accent">
              <Upload className="h-4 w-4" />
            </span>
            <span className="mt-3 text-xs font-bold text-ink">
              {fileName || "Choose a CSV file"}
            </span>
            <span className="mt-1 text-[10px] text-muted">
              Comma-separated values · max a few thousand rows
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                const text = await file.text();
                setImportResult(parseTransactionCsv(text, accounts));
              }}
            />
          </label>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-muted">
              Expected headers: Date, Description, Amount, Type, Category, Account, Status, Notes.
            </p>
            <button
              type="button"
              onClick={() => downloadFile("finora-import-template.csv", CSV_TEMPLATE, "text/csv")}
              className="shrink-0 text-[10px] font-bold text-accent-strong hover:underline dark:text-accent"
            >
              Download template
            </button>
          </div>

          {importResult ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-ink/[0.03] px-3 py-2 text-[10px] font-semibold">
                <Badge variant="positive">{importResult.rows.length} ready</Badge>
                <Badge variant={importResult.errors.length ? "negative" : "neutral"}>
                  {importResult.errors.length} issues
                </Badge>
                <span className="text-muted">{fileName}</span>
              </div>
              {importResult.errors.length > 0 ? (
                <div className="max-h-24 overflow-y-auto rounded-2xl bg-negative/5 p-3 text-[10px] leading-5 text-negative">
                  {importResult.errors.map((error, index) => (
                    <p key={index}>{error}</p>
                  ))}
                </div>
              ) : null}
              {importResult.rows.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-ink/[0.07]">
                  <table className="w-full text-left text-[10px]">
                    <thead className="bg-surface-2 text-[9px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Description</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.rows.slice(0, 5).map((row, index) => (
                        <tr key={index} className="border-t border-ink/[0.05]">
                          <td className="px-3 py-2 text-muted">{format(parseISO(row.date), "MMM d")}</td>
                          <td className="max-w-[160px] truncate px-3 py-2 font-semibold text-ink">
                            {row.description}
                          </td>
                          <td className="px-3 py-2 capitalize text-muted">{row.type}</td>
                          <td className="px-3 py-2 text-right font-bold text-ink">
                            {money(row.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
