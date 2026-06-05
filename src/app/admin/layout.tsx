import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage cards — Resource dashboard",
  description: "Add, edit, or remove dashboard resource cards."
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
