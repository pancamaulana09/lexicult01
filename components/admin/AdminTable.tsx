// src/components/admin/AdminTable.tsx
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Pencil } from "lucide-react";

interface AdminTableProps<T extends { id: string }> {
  columns: { key: keyof T; label: string }[];
  data: T[];
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export function AdminTable<T extends { id: string }>({
  columns,
  data,
  onDelete,
  onEdit,
}: AdminTableProps<T>) {
  return (
    <div className="rounded-md border border-gray-800 overflow-x-auto">
      <Table>
        <TableHeader className="bg-gray-900">
          <TableRow>
            {columns.map((col) => (
              <TableHead key={String(col.key)} className="text-gray-300">
                {col.label}
              </TableHead>
            ))}
            {(onEdit || onDelete) && (
              <TableHead className="text-gray-300">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row) => (
              <TableRow
                key={row.id}
                className="border-b border-gray-800 hover:bg-gray-950"
              >
                {columns.map((col) => (
                  <TableCell key={String(col.key)} className="py-3">
                    {String(row[col.key])}
                  </TableCell>
                ))}
                {(onEdit || onDelete) && (
                  <TableCell className="py-3 flex gap-2">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(row.id)}
                        className="text-blue-400 hover:bg-gray-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(row.id)}
                        className="text-red-400 hover:bg-gray-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length + 1}
                className="text-center text-gray-400 py-6"
              >
                No records found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
