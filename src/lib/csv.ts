import { parseISO } from "date-fns";
import type { Account, Transaction, TransactionInput, TransactionType } from "./types";
import { CATEGORIES, getCategory } from "./categories";

export function csvEscape(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (inQuotes) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
    } else if (character === '"') {
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (character !== "\r") {
      field += character;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((item) => item.some((cell) => cell.trim() !== ""));
}

export function transactionsToCsv(transactions: Transaction[], accounts: Account[]): string {
  const accountName = (id?: string) => accounts.find((account) => account.id === id)?.name ?? "";
  const rows: unknown[][] = [
    [
      "Date",
      "Description",
      "Merchant",
      "Amount",
      "Type",
      "Category",
      "Subcategory",
      "Account",
      "To Account",
      "Status",
      "Notes",
    ],
    ...transactions.map((transaction) => [
      transaction.date.slice(0, 10),
      transaction.description,
      transaction.merchant ?? "",
      transaction.amount.toFixed(2),
      transaction.type,
      transaction.category,
      transaction.subcategory ?? "",
      accountName(transaction.accountId),
      accountName(transaction.toAccountId),
      transaction.status,
      transaction.notes ?? "",
    ]),
  ];
  return toCsv(rows);
}

export const CSV_TEMPLATE = toCsv([
  [
    "Date",
    "Description",
    "Merchant",
    "Amount",
    "Type",
    "Category",
    "Subcategory",
    "Account",
    "Status",
    "Notes",
  ],
  [
    "2026-12-07",
    "Coffee with the team",
    "Blue Bottle Coffee",
    "8.50",
    "expense",
    "Dining",
    "Coffee",
    "Everyday Checking",
    "cleared",
    "Example row",
  ],
]);

export interface CsvImportResult {
  rows: TransactionInput[];
  errors: string[];
}

function normalizeType(value: string, amount: number): TransactionType | null {
  const normalized = value.trim().toLowerCase();
  if (normalized === "income" || normalized === "credit" || normalized === "deposit") return "income";
  if (normalized === "expense" || normalized === "debit" || normalized === "payment") return "expense";
  if (normalized === "transfer") return "transfer";
  if (!normalized) return amount < 0 ? "expense" : "income";
  return null;
}

export function parseTransactionCsv(
  text: string,
  accounts: Account[],
): CsvImportResult {
  const rows = parseCsv(text);
  const errors: string[] = [];
  const result: TransactionInput[] = [];
  if (rows.length === 0) return { rows: result, errors: ["The file is empty."] };
  if (accounts.length === 0) return { rows: result, errors: ["Add an account before importing."] };

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  const hasHeader = headers.includes("date") && headers.some((header) => header.includes("amount"));
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const indexOf = (...names: string[]) => headers.findIndex((header) => names.includes(header));

  const columns = hasHeader
    ? {
        date: indexOf("date"),
        description: indexOf("description", "name", "memo"),
        merchant: indexOf("merchant", "payee"),
        amount: indexOf("amount", "value"),
        type: indexOf("type", "kind"),
        category: indexOf("category"),
        subcategory: indexOf("subcategory", "sub category"),
        account: indexOf("account", "account name"),
        status: indexOf("status"),
        notes: indexOf("notes", "note", "memo"),
      }
    : {
        date: 0,
        description: 1,
        amount: 2,
        type: 3,
        category: 4,
        account: 5,
        status: 6,
        notes: 7,
        merchant: -1,
        subcategory: -1,
      };

  if (columns.date < 0 || columns.description < 0 || columns.amount < 0) {
    return {
      rows: result,
      errors: ["CSV must include Date, Description and Amount columns."],
    };
  }

  dataRows.forEach((row, rowIndex) => {
    const line = rowIndex + (hasHeader ? 2 : 1);
    const dateValue = row[columns.date]?.trim() ?? "";
    const description = row[columns.description]?.trim() ?? "";
    const amountValue = Number(row[columns.amount]?.replace(/[^0-9.-]/g, ""));
    const parsedDate = parseISO(dateValue);
    const fallbackDate = new Date(dateValue);

    if (!dateValue || (Number.isNaN(parsedDate.getTime()) && Number.isNaN(fallbackDate.getTime()))) {
      errors.push(`Row ${line}: invalid date “${dateValue}”.`);
      return;
    }
    if (!description) {
      errors.push(`Row ${line}: description is required.`);
      return;
    }
    if (!Number.isFinite(amountValue) || amountValue === 0) {
      errors.push(`Row ${line}: amount must be a non-zero number.`);
      return;
    }

    const type = normalizeType(row[columns.type] ?? "", amountValue);
    if (!type) {
      errors.push(`Row ${line}: unknown type “${row[columns.type]}”.`);
      return;
    }
    if (type === "transfer") {
      errors.push(`Row ${line}: transfers can't be imported from CSV yet.`);
      return;
    }

    const accountValue = row[columns.account]?.trim() ?? "";
    const account =
      accounts.find(
        (item) =>
          item.name.toLowerCase() === accountValue.toLowerCase() ||
          item.last4.toLowerCase() === accountValue.toLowerCase() ||
          `${item.institution} ${item.last4}`.toLowerCase() === accountValue.toLowerCase(),
      ) ?? (accountValue ? undefined : accounts[0]);

    if (!account) {
      errors.push(`Row ${line}: account “${accountValue}” was not found.`);
      return;
    }

    const categoryValue = row[columns.category]?.trim() ?? "";
    const category =
      CATEGORIES.find((item) => item.name.toLowerCase() === categoryValue.toLowerCase())?.name ??
      (type === "income" ? "Other income" : "Other");
    const subcategory = row[columns.subcategory]?.trim() || undefined;
    const validSubcategory =
      subcategory && getCategory(category).subcategories.includes(subcategory)
        ? subcategory
        : undefined;
    const statusValue = (row[columns.status] ?? "").trim().toLowerCase();
    const date = Number.isNaN(parsedDate.getTime()) ? fallbackDate : parsedDate;

    result.push({
      date: date.toISOString(),
      description,
      merchant: row[columns.merchant]?.trim() || undefined,
      amount: Math.abs(amountValue),
      type,
      category,
      subcategory: validSubcategory,
      accountId: account.id,
      status: statusValue === "pending" ? "pending" : "cleared",
      notes: row[columns.notes]?.trim() || undefined,
    });
  });

  return { rows: result, errors };
}
