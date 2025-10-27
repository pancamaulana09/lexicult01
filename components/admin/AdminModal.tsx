// src/components/admin/AdminModal.tsx
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ReactNode, useState } from "react";

interface AdminModalProps {
  title: string;
  trigger?: ReactNode;
  children: ReactNode;
  onSave?: () => void;
  onCancel?: () => void;
}

export function AdminModal({
  title,
  trigger,
  children,
  onSave,
  onCancel,
}: AdminModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-3xl max-h-screen overflow-y-auto bg-black text-white border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">{title}</DialogTitle>
        </DialogHeader>
        <div>{children}</div>
        {/* Only show Save/Cancel if onSave is provided */}
        {onSave && (
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={onCancel || (() => setOpen(false))}
              className="border-gray-700 text-gray-300 hover:bg-gray-900"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                onSave();
                setOpen(false);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}