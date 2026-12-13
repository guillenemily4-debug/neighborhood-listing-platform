"use client";

type SearchFiltersProps = {
  search: string;
  bedrooms: string;
  onSearchChange: (value: string) => void;
  onBedroomsChange: (value: string) => void;
  onReset: () => void;
};

export default function SearchFilters({ search, bedrooms, onSearchChange, onBedroomsChange, onReset }: SearchFiltersProps) {
  return (
    <form
      role="search"
      aria-labelledby="search-heading"
      onSubmit={(event) => event.preventDefault()}
      className="mt-6 rounded-lg bg-white p-6 shadow"
    >
      <h3 id="search-heading" className="text-xl font-semibold">Search Properties</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="property-search" className="block font-medium">Search by name or location</label>
          <input
            id="property-search"
            type="search"
            value={search}
            maxLength={100}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Enter property name or city"
            className="mt-2 min-h-11 w-full rounded-lg border border-gray-500 p-3"
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="bedroom-filter" className="block font-medium">Minimum bedrooms</label>
          <select
            id="bedroom-filter"
            value={bedrooms}
            onChange={(event) => onBedroomsChange(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-lg border border-gray-500 bg-white p-3"
          >
            <option value="">Any</option>
            <option value="1">1+ bedrooms</option>
            <option value="2">2+ bedrooms</option>
            <option value="3">3+ bedrooms</option>
            <option value="4">4+ bedrooms</option>
          </select>
        </div>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 min-h-11 rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-700"
      >
        Clear Filters
      </button>
    </form>
  );
}
