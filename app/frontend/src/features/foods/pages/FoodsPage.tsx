import { useState } from "react";
import { Link } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { PaginationControls } from "@/shared/components/PaginationControls";

import type { FoodSortField, SortDirection } from "../api/foods.types";
import { useDeleteFood } from "../hooks/useDeleteFood";
import { useFoods } from "../hooks/useFoods";

export function FoodsPage() {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<FoodSortField | undefined>();
  const [direction, setDirection] = useState<SortDirection>("asc");
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const { foods, pagination, error, isLoading } = useFoods({
    page,
    sort_by: sortBy,
    direction,
    include_deleted: includeDeleted,
  });
  const deleteMutation = useDeleteFood();

  return (
    <main className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Foods</h1>
        <Link to="/foods/new">Create food</Link>
      </div>
      <div className="flex flex-wrap gap-4">
        <label>
          Sort by
          <select
            value={sortBy ?? ""}
            onChange={(event) => {
              setPage(1);
              setSortBy((event.target.value || undefined) as FoodSortField | undefined);
            }}
          >
            <option value="">Default</option>
            <option value="kcal">Kcal</option>
            <option value="protein">Protein</option>
            <option value="carbs">Carbs</option>
            <option value="fat">Fat</option>
          </select>
        </label>
        <label>
          Direction
          <select
            value={direction}
            onChange={(event) => setDirection(event.target.value as SortDirection)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <label>
          <input
            checked={includeDeleted}
            type="checkbox"
            onChange={(event) => {
              setPage(1);
              setIncludeDeleted(event.target.checked);
            }}
          />
          Include deleted
        </label>
      </div>
      {isLoading ? <p>Loading foods...</p> : null}
      <ApiErrorMessage error={error ?? deleteMutation.error} />
      {!isLoading && foods.length === 0 ? <p>No foods found.</p> : null}
      <ul className="grid gap-3">
        {foods.map((food) => (
          <li className="border bg-white p-4" key={food.id}>
            <strong>{food.name}</strong> — {food.kcal} kcal, {food.protein} g protein, {food.carbs}{" "}
            g carbs, {food.fat} g fat
            {food.is_deleted ? <span> (deleted)</span> : null}
            {!food.is_deleted ? (
              <div className="mt-2 flex gap-3">
                <Link to={`/foods/${food.id}/edit`}>Edit</Link>
                <button
                  disabled={deleteMutation.isDeleting}
                  onClick={() => void deleteMutation.deleteFood(food.id)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {pagination ? <PaginationControls {...pagination} onPageChange={setPage} /> : null}
    </main>
  );
}
