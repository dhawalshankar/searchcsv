import { loadCompanies } from "@/lib/loadCompanies";
import { SearchApp } from "@/components/SearchApp";

export const dynamic = "force-static";

export default function HomePage() {
  const { companies, states, statuses } = loadCompanies();

  return (
    <SearchApp
      companies={companies}
      states={states}
      statuses={statuses}
    />
  );
}
