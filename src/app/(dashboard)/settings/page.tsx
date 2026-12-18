import type { Metadata } from "next";
import { SettingsForm } from "@/components/features/settings/settings-form";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Pengaturan" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan" />
      <SettingsForm />
    </>
  );
}
