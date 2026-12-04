import Button from '../common/Button';
import { inputClass } from '../common/FormField';
import { MapPinIcon, SearchIcon, SlidersIcon } from '../common/Icons';

const JobFilters = ({ filters, onChange, onClear }) => (
  <aside className="hs-filter-rail stack-4" aria-label="Job filters">
    <div className="d-flex align-items-center justify-content-between pb-2 border-bottom">
      <div className="d-flex align-items-center gap-2">
        <SlidersIcon className="icon-size-4 text-primary" />
        <h2 className="fs-6 fw-bold mb-0">Filter Roles</h2>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold text-accent"
      >
        Reset
      </button>
    </div>

    <div className="stack-3">
      <div>
        <label className="form-label mb-1">Keywords</label>
        <div className="position-relative">
          <SearchIcon className="icon-size-4 text-secondary position-absolute icon-offset-search" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Title, company, or skill..."
            className={`${inputClass} ps-5`}
          />
        </div>
      </div>

      <div>
        <label className="form-label mb-1">Location</label>
        <div className="position-relative">
          <MapPinIcon className="icon-size-4 text-secondary position-absolute icon-offset-search" />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => onChange({ location: e.target.value, page: 1 })}
            placeholder="e.g. Bengaluru, Remote"
            className={`${inputClass} ps-5`}
          />
        </div>
      </div>

      <div>
        <label className="form-label mb-1">Job Type</label>
        <select
          value={filters.jobType}
          onChange={(e) => onChange({ jobType: e.target.value, page: 1 })}
          className={inputClass}
        >
          <option value="">All Job Types</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
          <option value="Remote">Remote</option>
        </select>
      </div>

      <div>
        <label className="form-label mb-1">Experience Level</label>
        <select
          value={filters.experience}
          onChange={(e) => onChange({ experience: e.target.value, page: 1 })}
          className={inputClass}
        >
          <option value="">All Experience Levels</option>
          <option value="Entry Level">Entry Level</option>
          <option value="1-3 Years">1-3 Years</option>
          <option value="3-5 Years">3-5 Years</option>
          <option value="5+ Years">5+ Years</option>
        </select>
      </div>

      <div>
        <label className="form-label mb-1">Annual Salary Range</label>
        <div className="layout-grid layout-grid-2 gap-2">
          <input
            type="number"
            min="0"
            value={filters.minSalary}
            onChange={(e) => onChange({ minSalary: e.target.value, page: 1 })}
            placeholder="Min"
            className={inputClass}
          />
          <input
            type="number"
            min="0"
            value={filters.maxSalary}
            onChange={(e) => onChange({ maxSalary: e.target.value, page: 1 })}
            placeholder="Max"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="form-label mb-1">Sort Order</label>
        <select
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value, page: 1 })}
          className={inputClass}
        >
          <option value="recent">Recently Posted</option>
          <option value="salary_high">Salary: High to Low</option>
          <option value="salary_low">Salary: Low to High</option>
          <option value="deadline">Earliest Deadline</option>
        </select>
      </div>
    </div>

    <Button variant="secondary" onClick={onClear} className="w-100">
      Clear All Filters
    </Button>
  </aside>
);

export default JobFilters;
