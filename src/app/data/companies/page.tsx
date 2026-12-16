import { ProductWorkspace } from "@/components/noro-data/ProductWorkspace";
import { Suspense } from "react";

export const metadata = { title: "SelfRelay companies" };

export default function CompaniesPage() {
  return (
    <Suspense>
      <ProductWorkspace product="intelligence" />
    </Suspense>
  );
}
