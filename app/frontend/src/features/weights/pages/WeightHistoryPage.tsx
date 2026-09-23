import { useState } from "react";
import { Link } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { PaginationControls } from "@/shared/components/PaginationControls";

import { useDeleteWeight } from "../hooks/useDeleteWeight";
import { useWeights } from "../hooks/useWeights";

export function WeightHistoryPage() {
  const [page, setPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const { weights, pagination, error, isLoading } = useWeights({
    page,
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
  });
  const deleteMutation = useDeleteWeight();

  return (
    <main className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Weight history</h1>
        <Link to="/weight/new">Record weight</Link>
      </div>
      <div className="flex gap-4">
        <label>
          From{" "}
          <input
            type="date"
            value={fromDate}
            onChange={(event) => {
              setPage(1);
              setFromDate(event.target.value);
            }}
          />
        </label>
        <label>
          To{" "}
          <input
            type="date"
            value={toDate}
            onChange={(event) => {
              setPage(1);
              setToDate(event.target.value);
            }}
          />
        </label>
      </div>
      {isLoading ? <p>Loading weights...</p> : null}
      <ApiErrorMessage error={error ?? deleteMutation.error} />
      {!isLoading && weights.length === 0 ? <p>No weights recorded.</p> : null}
      <table className="w-full bg-white text-left">
        <thead>
          <tr>
            <th>Date</th>
            <th>Weight</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {weights.map((weight) => (
            <tr key={weight.id}>
              <td>{weight.date}</td>
              <td>{weight.weight} kg</td>
              <td>
                <button
                  disabled={deleteMutation.isDeleting}
                  onClick={() => void deleteMutation.deleteWeight(weight.id)}
                  type="button"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pagination ? <PaginationControls {...pagination} onPageChange={setPage} /> : null}
    </main>
  );
}
