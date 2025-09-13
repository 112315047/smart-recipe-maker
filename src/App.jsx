import { useState } from "react";
import SearchBar from "./components/SearchBar";
import RecipeList from "./components/RecipeList";
import RecipeModal from "./components/RecipeModal";

export default function App() {
  const [ingredients, setIngredients] = useState("");
  const [exactRecipes, setExactRecipes] = useState([]);
  const [partialRecipes, setPartialRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Filters
  const [cuisine, setCuisine] = useState("");
  const [diet, setDiet] = useState("");
  const [time, setTime] = useState("");

  const fetchRecipes = async () => {
    if (!ingredients.trim()) {
      setError("Please enter at least one ingredient.");
      return;
    }

    setLoading(true);
    setError("");
    setExactRecipes([]);
    setPartialRecipes([]);

    try {
      const ingredientList = ingredients
        .split(",")
        .map((ing) => ing.trim().toLowerCase())
        .filter((ing) => ing);

      const allResults = await Promise.all(
        ingredientList.map(async (ingredient) => {
          const res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
          );
          const data = await res.json();
          return data.meals || [];
        })
      );

      const merged = allResults.flat();
      const uniqueRecipes = Array.from(
        new Map(merged.map((meal) => [meal.idMeal, meal])).values()
      );

      const detailedRecipes = await Promise.all(
        uniqueRecipes.map(async (recipe) => {
          const res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recipe.idMeal}`
          );
          const data = await res.json();
          return data.meals[0];
        })
      );

      // Filters: cuisine
      let filteredRecipes = detailedRecipes;
      if (cuisine) {
        filteredRecipes = filteredRecipes.filter(
          (r) => r.strArea.toLowerCase() === cuisine.toLowerCase()
        );
      }
      // Filters: diet
      if (diet) {
        filteredRecipes = filteredRecipes.filter((r) => {
          const ingredients = Array.from({ length: 20 }, (_, i) =>
            r[`strIngredient${i + 1}`]
              ? r[`strIngredient${i + 1}`].toLowerCase()
              : null
          ).filter(Boolean);

          if (diet === "Vegetarian") {
            return !ingredients.some((ing) =>
              ["chicken", "beef", "pork", "fish", "lamb", "shrimp"].includes(ing)
            );
          }
          if (diet === "Vegan") {
            return !ingredients.some((ing) =>
              [
                "chicken",
                "beef",
                "pork",
                "fish",
                "lamb",
                "shrimp",
                "egg",
                "cheese",
                "milk",
                "butter",
              ].includes(ing)
            );
          }
          if (diet === "Keto") {
            return !ingredients.some((ing) =>
              ["rice", "bread", "pasta", "potato", "noodle"].includes(ing)
            );
          }
          return true;
        });
      }

      // Mock cooking times
      const mockTimes = ["15", "30", "60"];
      filteredRecipes = filteredRecipes.map((r) => ({
        ...r,
        mockTime: mockTimes[Math.floor(Math.random() * mockTimes.length)],
      }));

      if (time) {
        filteredRecipes = filteredRecipes.filter(
          (r) => parseInt(r.mockTime) <= parseInt(time)
        );
      }

      let exact = [];
      let partial = [];

      filteredRecipes.forEach((recipe) => {
        const recipeIngredients = [];
        for (let i = 1; i <= 20; i++) {
          const ing = recipe[`strIngredient${i}`];
          if (ing && ing.trim()) recipeIngredients.push(ing.toLowerCase());
        }

        const missing = recipeIngredients.filter(
          (ing) => !ingredientList.includes(ing)
        );

        if (missing.length === 0) {
          exact.push(recipe);
        } else {
          partial.push({ ...recipe, missing });
        }
      });

      partial.sort((a, b) => a.missing.length - b.missing.length);

      setExactRecipes(exact);
      setPartialRecipes(partial);

      if (exact.length === 0 && partial.length === 0) {
        setError("No recipes found for the given filters.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-screen bg-cover bg-center bg-no-repeat flex flex-col items-center justify-center"
      style={{
        backgroundImage: "url('/kitchen.jpg')",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-70"></div>

      <div className="relative z-10 w-full max-w-4xl px-4">
        <h1 className="mb-6 flex items-center justify-center gap-3 text-4xl font-extrabold text-white">
          <span>🔍</span> Recipe Maker
        </h1>

<SearchBar
  ingredients={ingredients}
  setIngredients={setIngredients}
  onSearch={fetchRecipes}
  inputClassName="flex-1 rounded-l-full border-2 border-purple-500 bg-white px-5 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
  buttonClassName="rounded-r-full bg-purple-700 border-2 border-purple-700 px-6 py-3 font-semibold text-white shadow-md hover:bg-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-900 transition"
/>

        {/* Filters with gap below search bar */}
        <div className="mt-6 flex gap-4 justify-center">

          <select
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            className="w-40 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm hover:shadow-md focus:border-purple-600 focus:ring-2 focus:ring-purple-600"
          >
            <option value="" className="text-gray-400">
              🌍 All Cuisines
            </option>
            <option value="Indian">Indian</option>
            <option value="Italian">Italian</option>
            <option value="Mexican">Mexican</option>
            <option value="American">American</option>
            <option value="Chinese">Chinese</option>
          </select>

          <select
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
            className="w-40 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm hover:shadow-md focus:border-purple-600 focus:ring-2 focus:ring-purple-600"
          >
            <option value="" className="text-gray-400">
              🥗 All Diets
            </option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Keto">Keto</option>
          </select>

          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-40 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm hover:shadow-md focus:border-purple-600 focus:ring-2 focus:ring-purple-600"
          >
            <option value="" className="text-gray-400">
              ⏱ Any Time
            </option>
            <option value="15">Under 15 mins</option>
            <option value="30">Under 30 mins</option>
            <option value="60">Under 60 mins</option>
          </select>
        </div>

        {loading && (
          <p className="mt-6 text-center text-purple-300 font-semibold">
            Loading recipes...
          </p>
        )}
        {error && (
          <p className="mt-6 text-center text-red-400 font-semibold">{error}</p>
        )}

        {exactRecipes.length > 0 && (
          <>
            <h2 className="mt-10 mb-4 text-2xl font-semibold text-green-400">
              ✅ Recipes you can cook now:
            </h2>
            <RecipeList
              recipes={exactRecipes}
              onViewDetails={setSelectedRecipe}
              cardClassName="bg-white rounded-xl shadow-md p-4 transition hover:shadow-xl"
              titleClassName="text-gray-900 font-bold"
              buttonClassName="mt-3 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </>
        )}

        {partialRecipes.length > 0 && (
          <>
            <h2 className="mt-10 mb-4 text-2xl font-semibold text-orange-400">
              ⚡ Almost there (missing ingredients):
            </h2>
            <RecipeList
              recipes={partialRecipes}
              onViewDetails={setSelectedRecipe}
              showMissing
              cardClassName="bg-white rounded-xl shadow-md p-4 transition hover:shadow-xl"
              titleClassName="text-gray-900 font-bold"
              buttonClassName="mt-3 rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-700"
              missingClassName="text-red-600 font-semibold"
            />
          </>
        )}

        {selectedRecipe && (
          <RecipeModal
            recipe={selectedRecipe}
            onClose={() => setSelectedRecipe(null)}
          />
        )}
      </div>
    </div>
  );
}
