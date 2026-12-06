import { cn } from '@/lib/utils/cn';
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  selectedRows?: Set<string>;
  onSelectionChange?: (selected: Set<string>) => void;
  pagination?: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
  loading?: boolean;
  emptyMessage?: string;
  rowActions?: {
    label: string;
    onClick: (row: T) => void;
    variant?: 'default' | 'destructive' | 'ghost';
  }[];
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  sortBy,
  sortOrder,
  onSort,
  onRowClick,
  selectable = false,
  selectedRows = new Set(),
  onSelectionChange,
  pagination,
  loading = false,
  emptyMessage = 'No data available',
  rowActions,
  className,
}: DataTableProps<T>) {
  const [selectAll, setSelectAll] = React.useState(false);

  React.useEffect(() => {
    if (data.length > 0) {
      setSelectAll(data.every(row => selectedRows.has(keyExtractor(row))));
    } else {
      setSelectAll(false);
    }
  }, [data, selectedRows, keyExtractor]);

  const handleSelectAll = () => {
    if (selectAll) {
      onSelectionChange?.(new Set());
    } else {
      const newSelection = new Set(data.map(keyExtractor));
      onSelectionChange?.(newSelection);
    }
  };

  const handleRowSelect = (row: T) => {
    const key = keyExtractor(row);
    const newSelection = new Set(selectedRows);
    if (newSelection.has(key)) {
      newSelection.delete(key);
    } else {
      newSelection.add(key);
    }
    onSelectionChange?.(newSelection);
  };

  const handleSort = (key: string) => {
    if (onSort) {
      onSort(key);
    }
  };

  const renderCell = (row: T, column: Column<T>, index: number) => {
    if (column.render) {
      return column.render(row, index);
    }
    return (row as any)[column.key];
  };

  const getSortIcon = (key: string) => {
    if (sortBy !== key) return null;
    return sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <Table className={className}>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              {columns.map((col) => (
                <TableCell key={col.key}>
                  <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (data.length === 0) {
    return (
      <Table className={className}>
        <TableBody>
          <TableRow>
            <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="text-center py-12">
              <p className="text-muted-foreground">{emptyMessage}</p>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  return (
    <div className={cn('relative w-full overflow-auto', className)}>
      <Table>
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHead className="w-12">
                <Checkbox
                  checked={selectAll}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all rows"
                />
              </TableHead>
            )}
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={cn(
                  column.align === 'center' && 'text-center',
                  column.align === 'right' && 'text-right',
                  column.className
                )}
                style={{ width: column.width }}
              >
                <div className="flex items-center gap-1">
                  <span>{column.header}</span>
                  {column.sortable && onSort && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleSort(column.key)}
                      className="h-6 w-6 p-0"
                    >
                      {getSortIcon(column.key)}
                    </Button>
                  )}
                </div>
              </TableHead>
            ))}
            {rowActions && rowActions.length > 0 && (
              <TableHead className="w-24 text-right">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, rowIndex) => {
            const key = keyExtractor(row);
            const isSelected = selectedRows.has(key);
            return (
              <TableRow
                key={key}
                className={cn(
                  onRowClick && 'cursor-pointer hover:bg-muted/50',
                  isSelected && 'bg-primary/5'
                )}
                onClick={() => {
                  if (onRowClick && !selectable) onRowClick(row);
                  if (selectable) handleRowSelect(row);
                }}
                data-selected={isSelected}
              >
                {selectable && (
                  <TableCell className="text-center">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleRowSelect(row)}
                      aria-label={`Select row ${rowIndex + 1}`}
                    />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn(
                      column.align === 'center' && 'text-center',
                      column.align === 'right' && 'text-right',
                      column.className
                    )}
                  >
                    {renderCell(row, column, rowIndex)}
                  </TableCell>
                ))}
                {rowActions && rowActions.length > 0 && (
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {rowActions.map((action, index) => (
                        <Button
                          key={index}
                          variant={action.variant || 'ghost'}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            action.onClick(row);
                          }}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {pagination && (
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}