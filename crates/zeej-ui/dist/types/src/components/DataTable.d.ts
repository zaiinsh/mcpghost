import { type ReactNode } from "react";
export interface TableColumn<T> {
    key: string;
    label: string;
    /** sortable by this column (default false) */
    sortable?: boolean;
    /** right-align (numbers) */
    numeric?: boolean;
    render: (row: T) => ReactNode;
    /** plain-text value used for sorting + searching */
    text?: (row: T) => string;
}
export interface TableFilter {
    id: string;
    label: string;
    /** keep the row when true */
    match: (row: unknown) => boolean;
}
export interface DataTableProps<T> {
    columns: Array<TableColumn<T>>;
    rows: T[];
    /** row key (must be unique) */
    rowKey: (row: T) => string;
    /** pill filters shown above the table */
    filters?: TableFilter[];
    /** search placeholder */
    searchPlaceholder?: string;
    /** rows per page (default 8) */
    pageSize?: number;
    /** hover actions rendered in the last column */
    rowActions?: (row: T) => ReactNode;
    emptyLabel?: string;
}
/**
 * Sortable columns, pill filters, search, hover actions, sober pagination.
 * Headers are 11px uppercase. Key column stays visible.
 */
export declare function DataTable<T>({ columns, rows, rowKey, filters, searchPlaceholder, pageSize, rowActions, emptyLabel, }: DataTableProps<T>): import("react").JSX.Element;
