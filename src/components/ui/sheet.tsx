"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;

export function SheetContent({ className, children, ...props }: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60" />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn("fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r bg-surface p-3 animate-in slide-in-from-left duration-200", className)}
        {...props}
      >
        <Dialog.Title className="mb-4 px-3 font-semibold">Administrasi Bimbel</Dialog.Title>
        {children}
        <Dialog.Close aria-label="Tutup menu" className="absolute right-3 top-3"><X className="h-4 w-4" /></Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
