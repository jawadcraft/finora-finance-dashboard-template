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
    <div className="fin-flex fin-items-start fin-justify-between fin-gap-4 fin-border-b fin-border-ink-0-06 fin-py-2-5 fin-last-border-0">
      <span className="fin-text-10px fin-font-semibold fin-uppercase fin-tracking-0-08em fin-text-muted">{label}</span>
      <span className="fin-text-right fin-text-11px fin-font-semibold fin-text-ink">{children}</span>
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
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-semibold fin-text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
      headerClassName: "fin-hidden fin-md-table-cell",
      className: "fin-hidden fin-md-table-cell",
    },
    {
      id: "description",
      header: "Transaction",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="fin-flex fin-min-w-0 fin-items-center fin-gap-2-5">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="fin-min-w-0">
            <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{transaction.description}</p>
            <p className="fin-truncate fin-text-9px fin-font-medium fin-text-muted">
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
        <span className="fin-text-10px fin-font-semibold fin-text-ink-70">{transaction.category}</span>
      ),
      headerClassName: "fin-hidden fin-lg-table-cell",
      className: "fin-hidden fin-lg-table-cell",
    },
    {
      id: "account",
      header: "Account",
      sortValue: (transaction) => accountName(transaction.accountId),
      cell: (transaction) => (
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-medium fin-text-muted">
          {accountName(transaction.accountId)}
        </span>
      ),
      headerClassName: "fin-hidden fin-xl-table-cell",
      className: "fin-hidden fin-xl-table-cell",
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
      headerClassName: "fin-hidden fin-sm-table-cell",
      className: "fin-hidden fin-sm-table-cell",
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
            "fin-whitespace-nowrap fin-text-11px fin-font-extrabold",
            transaction.type === "income" && "fin-text-positive",
            transaction.type === "transfer" && "fin-text-muted",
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
            trigger={<MoreHorizontal className="fin-h-3-5 fin-w-3-5" />}
            triggerClassName="fin-h-7 fin-w-7 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
            contentClassName="fin-w-44"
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
            <Button variant="soft" size="md" onClick={() => setImportOpen(true)} className="fin-gap-1-5">
              <Upload className="fin-h-4 fin-w-4" /> Import CSV
            </Button>
            <Dropdown
              label="Export transactions"
              trigger={
                <>
                  <Download className="fin-h-3-5 fin-w-3-5" /> Export
                </>
              }
              triggerClassName="fin-h-11 fin-gap-1-5 fin-rounded-full fin-border fin-border-ink-15 fin-px-4 fin-text-sm fin-font-bold fin-text-ink fin-transition fin-hover-bg-ink-0-03"
              contentClassName="fin-w-52"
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
              className="fin-gap-1-5"
            >
              <Plus className="fin-h-4 fin-w-4" /> Add transaction
            </Button>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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
            <Plus className="fin-h-3-5 fin-w-3-5" /> Add transaction
          </Button>
        }
        toolbar={
          <div className="fin-space-y-2-5">
            <div className="fin-flex fin-flex-col fin-gap-2 fin-xl-flex-row fin-xl-items-center fin-xl-justify-between">
              <div className="fin-flex fin-flex-1 fin-flex-wrap fin-items-center fin-gap-2">
                <div className="fin-relative fin-min-w-170px fin-flex-1 fin-sm-max-w-xs">
                  <Search className="fin-pointer-events-none fin-absolute fin-left-3 fin-top-1-2 fin-h-3-5 fin-w-3-5 fin-neg-translate-y-1-2 fin-text-muted" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search transactions…"
                    className="fin-h-9 fin-rounded-full fin-pl-9 fin-text-xs"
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
                  className="fin-gap-1-5"
                >
                  <SlidersHorizontal className="fin-h-3-5 fin-w-3-5" />
                  Filters
                  {advancedCount > 0 ? (
                    <span className="fin-rounded-full fin-bg-14201a fin-px-1-5 fin-py-0-5 fin-text-9px fin-font-bold fin-text-white">
                      {advancedCount}
                    </span>
                  ) : null}
                </Button>
                {hasFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-px-2 fin-py-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
                  >
                    <FilterX className="fin-h-3-5 fin-w-3-5" /> Clear
                  </button>
                ) : null}
              </div>
              <p className="fin-shrink-0 fin-text-10px fin-font-medium fin-text-muted">
                {filtered.length} of {transactions.length} transactions
              </p>
            </div>

            {selected.length > 0 ? (
              <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-2 fin-rounded-2xl fin-bg-accent-15 fin-px-3 fin-py-2">
                <span className="fin-text-10px fin-font-bold fin-text-ink">
                  {selected.length} selected
                </span>
                <Dropdown
                  label="Categorize selected"
                  trigger={<>Categorize</>}
                  triggerClassName="fin-h-7 fin-rounded-full fin-bg-surface fin-px-2-5 fin-text-10px fin-font-bold fin-text-ink fin-shadow-sm"
                  contentClassName="fin-max-h-64 fin-w-48 fin-overflow-y-auto"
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
                  className="fin-rounded-full fin-bg-surface fin-px-2-5 fin-py-1-5 fin-text-10px fin-font-bold fin-text-ink fin-shadow-sm fin-transition fin-hover-bg-surface-2"
                >
                  Export selected
                </button>
                <button
                  type="button"
                  onClick={() => setBulkDeleteOpen(true)}
                  className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-px-2 fin-py-1 fin-text-10px fin-font-bold fin-text-negative fin-transition fin-hover-bg-negative-10"
                >
                  <Trash2 className="fin-h-3 fin-w-3" /> Delete
                </button>
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  aria-label="Clear selection"
                  className="fin-ml-auto fin-rounded-full fin-p-1 fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
                >
                  <X className="fin-h-3-5 fin-w-3-5" />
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
        <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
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
            <div className="fin-flex fin-items-center fin-gap-2">
              <Input
                type="number"
                min="0"
                placeholder="Min"
                value={minAmount}
                onChange={(event) => setMinAmount(event.target.value)}
              />
              <span className="fin-text-xs fin-text-muted">to</span>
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
                <Trash2 className="fin-h-3-5 fin-w-3-5" /> Delete
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditing(detail);
                  setDetail(null);
                  setFormOpen(true);
                }}
              >
                <Pencil className="fin-h-3-5 fin-w-3-5" /> Edit transaction
              </Button>
            </>
          ) : null
        }
      >
        {detail ? (
          <div>
            <div className="fin-flex fin-flex-col fin-items-center fin-rounded-3xl fin-bg-surface-2 fin-py-6">
              <CategoryIcon category={detail.category} size="lg" />
              <p className="fin-mt-3 fin-text-2xl fin-font-extrabold fin-tracking-tightest fin-text-ink">
                <Money
                  value={detail.type === "income" ? detail.amount : -detail.amount}
                  signed={detail.type === "income"}
                />
              </p>
              <p className="fin-mt-1 fin-text-xs fin-font-medium fin-text-muted">{detail.description}</p>
              <div className="fin-mt-3 fin-flex fin-items-center fin-gap-1-5">
                <Badge variant="accent">{detail.type}</Badge>
                <Badge variant={detail.status === "cleared" ? "positive" : "warning"}>
                  {detail.status}
                </Badge>
              </div>
            </div>
            <div className="fin-mt-4">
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
              <Upload className="fin-h-3-5 fin-w-3-5" />
              Import {importResult?.rows.length ?? 0} transactions
            </Button>
          </>
        }
      >
        <div className="fin-space-y-4">
          <label className="fin-flex fin-cursor-pointer fin-flex-col fin-items-center fin-justify-center fin-rounded-2xl fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-2-60 fin-px-4 fin-py-8 fin-text-center fin-transition fin-hover-border-accent-strong-50 fin-hover-bg-accent-0-04">
            <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-full fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
              <Upload className="fin-h-4 fin-w-4" />
            </span>
            <span className="fin-mt-3 fin-text-xs fin-font-bold fin-text-ink">
              {fileName || "Choose a CSV file"}
            </span>
            <span className="fin-mt-1 fin-text-10px fin-text-muted">
              Comma-separated values · max a few thousand rows
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="fin-sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                const text = await file.text();
                setImportResult(parseTransactionCsv(text, accounts));
              }}
            />
          </label>

          <div className="fin-flex fin-items-center fin-justify-between fin-gap-2">
            <p className="fin-text-10px fin-text-muted">
              Expected headers: Date, Description, Amount, Type, Category, Account, Status, Notes.
            </p>
            <button
              type="button"
              onClick={() => downloadFile("finora-import-template.csv", CSV_TEMPLATE, "text/csv")}
              className="fin-shrink-0 fin-text-10px fin-font-bold fin-text-accent-strong fin-hover-underline fin-dark-text-accent"
            >
              Download template
            </button>
          </div>

          {importResult ? (
            <div className="fin-space-y-3">
              <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-2 fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2 fin-text-10px fin-font-semibold">
                <Badge variant="positive">{importResult.rows.length} ready</Badge>
                <Badge variant={importResult.errors.length ? "negative" : "neutral"}>
                  {importResult.errors.length} issues
                </Badge>
                <span className="fin-text-muted">{fileName}</span>
              </div>
              {importResult.errors.length > 0 ? (
                <div className="fin-max-h-24 fin-overflow-y-auto fin-rounded-2xl fin-bg-negative-5 fin-p-3 fin-text-10px fin-leading-5 fin-text-negative">
                  {importResult.errors.map((error, index) => (
                    <p key={index}>{error}</p>
                  ))}
                </div>
              ) : null}
              {importResult.rows.length > 0 ? (
                <div className="fin-overflow-hidden fin-rounded-2xl fin-border fin-border-ink-0-07">
                  <table className="fin-w-full fin-text-left fin-text-10px">
                    <thead className="fin-bg-surface-2 fin-text-9px fin-uppercase fin-tracking-0-08em fin-text-muted">
                      <tr>
                        <th className="fin-px-3 fin-py-2">Date</th>
                        <th className="fin-px-3 fin-py-2">Description</th>
                        <th className="fin-px-3 fin-py-2">Type</th>
                        <th className="fin-px-3 fin-py-2 fin-text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.rows.slice(0, 5).map((row, index) => (
                        <tr key={index} className="fin-border-t fin-border-ink-0-05">
                          <td className="fin-px-3 fin-py-2 fin-text-muted">{format(parseISO(row.date), "MMM d")}</td>
                          <td className="fin-max-w-160px fin-truncate fin-px-3 fin-py-2 fin-font-semibold fin-text-ink">
                            {row.description}
                          </td>
                          <td className="fin-px-3 fin-py-2 fin-capitalize fin-text-muted">{row.type}</td>
                          <td className="fin-px-3 fin-py-2 fin-text-right fin-font-bold fin-text-ink">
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
