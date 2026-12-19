export type FieldType = 'string' | 'email' | 'phone' | 'date' | 'number' | 'integer' | 'currency' | 'url' | 'boolean' | 'enum';

export interface Field {
  /** Property name in the rows you receive. */
  key: string;
  /** Name shown to the user. Defaults to the key. */
  label?: string;
  type?: FieldType;
  required?: boolean;
  /** Repeated values are errors. Comparison ignores case and surrounding spaces. */
  unique?: boolean;
  /** Extra header names that should match this field. */
  synonyms?: string[];
  /** Allowed values for `enum`. */
  options?: string[];
  /** Regular expression the whole value must match. */
  pattern?: string;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  /** Forces day-first or month-first. Left out, it is inferred per column. */
  dateOrder?: 'DMY' | 'MDY';
  /** Dialling code added to phone numbers written without one, for example "47". */
  defaultCountryCode?: string;
}

export interface Rule {
  type: 'requiredIf' | 'compare';
  field: string;
  whenField?: string;
  equals?: string;
  op?: '<' | '<=' | '>' | '>=' | '==' | '!=';
  other?: string;
}

export interface Schema {
  fields: Field[];
  rules?: Rule[];
}

export interface RowIssue {
  row: number;
  field: string;
  message: string;
}

export interface ImportResult<Row = Record<string, unknown>> {
  rows: Row[];
  rowCount: number;
  /** Cells that still failed validation. Empty unless invalid rows are allowed. */
  issues: { row: number; field: string; code: number }[];
  file: { name: string; kind: string; encoding: string; delimiter: string; sheet?: string };
}

export type Messages = Record<string, string>;
export type RowHook = (rows: Record<string, string>[], rowIds: number[]) => RowIssue[] | Promise<RowIssue[]>;

export interface ImporterOptions<Row = Record<string, unknown>> {
  /** The fields you expect. Left out, columns and types are inferred from the file. */
  schema?: Schema;
  onComplete?: (result: ImportResult<Row>) => void;
  /** Receives rows in batches of up to 5,000 and is awaited between batches. */
  onChunk?: (rows: Row[], done: boolean) => void | Promise<void>;
  /** Your own checks, run after the built-in ones. May be async. */
  rowHook?: RowHook;
  /** Text overrides, for wording or a language that is not bundled. */
  messages?: Messages;
  /** Adds a button that loads this file, for demos and empty states. */
  sample?: { name: string; text: string };
  /** Publishable key from your Typedrows account. Not needed on localhost. */
  licenseKey?: string;
  /** Offline token (Scale). With it the importer makes no network request. */
  licenseToken?: string;
  /** BCP 47 tag. Bundled: en, nb, de, fr, es, ar. Defaults to the page language. */
  locale?: string;
  dir?: 'ltr' | 'rtl';
  theme?: 'light' | 'dark';
  /** Lets the user finish with errors remaining; they are reported in `issues`. */
  allowInvalid?: boolean;
  /** Folder holding the importer's files, if you host them yourself. */
  assetBase?: string;
}

/** The `<typedrows-importer>` element, once its script has loaded. */
export interface ImporterElement extends HTMLElement {
  schema?: Schema;
  messages?: Messages;
  sample?: { name: string; text: string };
  rowHook?: RowHook;
  onComplete?: (result: ImportResult) => void;
  onChunk?: (rows: Record<string, unknown>[], done: boolean) => void | Promise<void>;
  load(file: File | { name: string; bytes: ArrayBuffer }): Promise<void>;
  reset(): void;
  toCsv(options?: { delimiter?: string; sanitize?: boolean }): Promise<string>;
}

export interface ImporterHandle {
  element: ImporterElement;
  load(file: File | { name: string; bytes: ArrayBuffer }): Promise<void>;
  reset(): void;
  toCsv(options?: { delimiter?: string; sanitize?: boolean }): Promise<string>;
}

// ---------------------------------------------------------------- headless

export interface FileInfo {
  name: string;
  kind: string;
  rows: number;
  encoding?: string;
  delimiter?: string;
  sheets?: string[];
  sheet?: number;
  headerRow: number;
  columns: { index: number; name: string; samples: string[] }[];
}

export interface MappedField extends Field {
  /** Index of the file column this field reads from, or null. */
  source: number | null;
  /** 0 to 1. Below 0.8 is worth showing to the user for confirmation. */
  confidence: number;
}

export interface Summary {
  rows: number;
  errorRows: number;
  canUndo: boolean;
  canRedo: boolean;
  fields: { key: string; errors: number }[];
}

export interface GridRow {
  id: number;
  values: string[];
  /** Error code per field, 0 when the cell is valid. */
  errors: number[];
}

type Changed = Summary & { changed: number };

export interface ImporterEngine {
  load(file: File | { name: string; bytes: ArrayBuffer } | { name: string; text: string }): Promise<FileInfo>;
  setHeaderRow(row: number): Promise<FileInfo>;
  setSheet(index: number): Promise<FileInfo>;
  setSchema(schema: Schema): Promise<MappedField[]>;
  inferSchema(): Promise<MappedField[]>;
  mapping(): Promise<MappedField[]>;
  map(field: string, source: number | null): Promise<MappedField[]>;
  validate(): Promise<Summary>;
  summary(): Promise<Summary>;
  filter(options?: { errorsOnly?: boolean; search?: string; field?: string | null }): Promise<number>;
  rows(start?: number, count?: number): Promise<GridRow[]>;
  setCell(rowId: number, field: string | number, value: string): Promise<Summary>;
  standardise(field?: string | number): Promise<Changed>;
  transform(kind: 'trim' | 'collapse' | 'lower' | 'upper' | 'title' | 'clear', field: string | number): Promise<Changed>;
  findReplace(find: string, replace: string, field?: string | number | null): Promise<Changed>;
  removeRows(rowIds: number[]): Promise<Summary>;
  removeInvalidRows(): Promise<Summary>;
  setIssues(issues: RowIssue[], clear?: boolean): Promise<Summary>;
  undo(): Promise<Summary>;
  redo(): Promise<Summary>;
  result<Row = Record<string, unknown>>(options?: { skipInvalid?: boolean; chunkSize?: number; onChunk?: (rows: Row[], done: boolean) => void | Promise<void> }): Promise<ImportResult<Row>>;
  toCsv(options?: { delimiter?: string; sanitize?: boolean }): Promise<string>;
  dispose(): void;
}

/** Error codes reported per cell. */
export const ErrorCode = {
  required: 1,
  email: 2,
  phone: 3,
  date: 4,
  number: 5,
  url: 6,
  pattern: 7,
  option: 8,
  duplicate: 9,
  length: 10,
  range: 11,
  rule: 12,
  custom: 13,
  boolean: 14,
  integer: 15,
} as const;
