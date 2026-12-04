import React from 'react';
import { InboxIcon } from './Icons';

const DataTable = React.memo(({ columns, data, keyField = '_id', emptyMessage = 'No records found.' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state text-center py-5 px-3 small text-secondary">
        <div className="hs-empty-icon mx-auto">
          <InboxIcon className="icon-size-5" />
        </div>
        <p className="mb-0 fw-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive rounded-3 border border-secondary-subtle overflow-hidden">
      <table className="table table-hover align-middle small mb-0">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="text-start">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row[keyField] || index}>
              {columns.map((col) => (
                <td key={col.key} className="align-middle">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

export default DataTable;
