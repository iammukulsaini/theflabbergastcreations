import type { Metadata } from "next";
import { PageForm } from "@/components/admin/PageForm";

export const metadata: Metadata = {
  title: "New Page",
};

export default function NewCustomPage() {
  return <PageForm />;
}
