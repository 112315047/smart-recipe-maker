export default function RecipeModal({ recipe, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-6">
      <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full p-6 overflow-y-auto max-h-[90vh] relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-2xl"
        >
          ✖
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {recipe.strMeal}
        </h2>
        <img
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          className="w-full h-60 object-cover rounded-lg mb-4"
        />

        <p className="mb-4 text-gray-700">
          <strong>Cuisine:</strong> {recipe.strArea || "N/A"} <br />
          <strong>Category:</strong> {recipe.strCategory || "N/A"} <br />
          <strong>Cooking Time:</strong>{" "}
          {recipe.mockTime ? `${recipe.mockTime} mins` : "N/A"}
        </p>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Ingredients:
        </h3>
        <ul className="list-disc pl-6 mb-4 text-gray-700">
          {Array.from({ length: 20 }, (_, i) => {
            const ing = recipe[`strIngredient${i + 1}`];
            const measure = recipe[`strMeasure${i + 1}`];
            return ing && ing.trim() ? (
              <li key={i}>
                {ing} {measure ? `- ${measure}` : ""}
              </li>
            ) : null;
          })}
        </ul>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Instructions:
        </h3>
        <p className="text-gray-700 whitespace-pre-line">
          {recipe.strInstructions || "No instructions available."}
        </p>
      </div>
    </div>
  );
}
