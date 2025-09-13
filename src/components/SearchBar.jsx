export default function SearchBar({
  ingredients,
  setIngredients,
  onSearch,
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Search Bar */}
      <div className="flex w-full">
        <input
          type="text"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          placeholder="Enter ingredients (comma separated)"
          className="flex-1 rounded-l-xl border-2 border-purple-600 p-3 text-gray-900 placeholder-gray-500 focus:outline-none"
        />
        <button
          onClick={onSearch}
          className="search-btn rounded-r-xl px-6 py-3 font-semibold transition"
        >
          Search
        </button>
      </div>
    </div>
  );
}
