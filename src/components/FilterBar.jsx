import { RotateCcw, Search } from 'lucide-react'
import { DropdownSelect } from './DropdownSelect'

const sortOptions = [
  { value: 'date-desc', label: 'Latest' },
  { value: 'date-asc', label: 'Oldest' },
  { value: 'category-asc', label: 'Category A-Z' },
  { value: 'status-asc', label: 'Completed first' },
  { value: 'status-desc', label: 'Pending first' },
]

export function FilterBar({
  categories,
  searchValue,
  activeCategory,
  activeStatus,
  activeType,
  activeSortBy,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onTypeChange,
  onSortChange,
  onReset,
  resultCount,
}) {
  const statusOptions = [
    { value: 'all', label: 'All statuses' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Pending', label: 'Pending' },
  ]

  const typeOptions = [
    { value: 'all', label: 'All types' },
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expense' },
  ]
  const activeFilters = [
    searchValue.trim() ? `Query: ${searchValue.trim()}` : null,
    activeStatus !== 'all' ? `Status: ${activeStatus}` : null,
    activeType !== 'all' ? `Type: ${activeType}` : null,
    activeCategory !== 'all' ? `Category: ${activeCategory}` : null,
    activeSortBy ? `Sort: ${sortOptions.find((option) => option.value === activeSortBy)?.label}` : null,
  ].filter(Boolean)

  return (
    <section className="panel filter-panel">
      <div className="filter-toolbar">
        <label className="search-shell">
          <span className="sr-only">Search transactions</span>
          <Search size={16} />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search transactions"
            placeholder="Search transactions by name or note"
          />
        </label>

        <div className="filter-toolbar__meta" aria-live="polite">
          <strong>{resultCount}</strong>
          <span>results</span>
        </div>

        <button className="ghost-button" type="button" onClick={onReset}>
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </div>

      <div className="filter-control-grid">
        <DropdownSelect
          label="Status"
          ariaLabel="Filter by status"
          value={activeStatus}
          options={statusOptions}
          onChange={onStatusChange}
        />

        <DropdownSelect
          label="Type"
          ariaLabel="Filter by type"
          value={activeType}
          options={typeOptions}
          onChange={onTypeChange}
        />

        <div className="sort-shell">
          <span className="dropdown-select__label">Sort</span>
          <div className="pill-group">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                className={`pill-button ${activeSortBy === option.value ? 'is-active' : ''}`}
                type="button"
                onClick={() => onSortChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="filter-summary" aria-live="polite">
        <span className="filter-summary__label">
          {activeFilters.length ? 'Active filters' : 'Current state'}
        </span>
        <div className="filter-summary__chips">
          {activeFilters.length ? (
            activeFilters.map((item) => (
              <span key={item} className="filter-summary__chip">
                {item}
              </span>
            ))
          ) : (
            <span className="filter-summary__chip filter-summary__chip--muted">
              All transactions are visible
            </span>
          )}
        </div>
      </div>

      <div className="category-pill-row" aria-label="Filter by category">
        <button
          className={`category-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
          type="button"
          aria-pressed={activeCategory === 'all'}
          onClick={() => onCategoryChange('all')}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category}
            className={`category-pill ${activeCategory === category ? 'is-active' : ''}`}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  )
}
