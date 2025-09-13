import { createContext, useContext, useState } from "react";

const RecipeContext = createContext();
export const useRecipes = () => useContext(RecipeContext);

export function RecipeProvider({ children }) {
  const [ingredients, setIngredients] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [diet, setDiet] = useState("");
  const [time, setTime] = useState("");
  const [exactRecipes, setExactRecipes] = useState([]);
  const [partialRecipes, setPartialRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch recipes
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

      // Fetch full details
      const detailedRecipes = await Promise.all(
        uniqueRecipes.map(async (recipe) => {
          const res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recipe.idMeal}`
          );
          const data = await res.json();
          return data.meals[0];
        })
      );

      // Apply filters
      let filtered = detailedRecipes;

      // Cuisine filter
      if (cuisine) {
        filtered = filtered.filter(
          (r) => r.strArea.toLowerCase() === cuisine.toLowerCase()
        );
      }

      // Diet filter (basic demo)
      if (diet === "Vegetarian") {
        filtered = filtered.filter((r) =>
          (r.strCategory || "").toLowerCase().includes("vegetarian")
        );
      } else if (diet === "Vegan") {
        filtered = filtered.filter(
          (r) =>
            !/beef|pork|chicken|fish|cheese|egg|milk/i.test(
              Object.values(r).join(" ")
            )
        );
      }

      // Cooking time filter (mock categories)
      if (time === "under15") {
        filtered = filtered.slice(0, 5);
      } else if (time === "under30") {
        filtered = filtered.slice(0, 10);
      }

      // Classify recipes
      let exact = [];
      let partial = [];

      filtered.forEach((recipe) => {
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
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <RecipeContext.Provider
      value={{
        ingredients,
        setIngredients,
        cuisine,
        setCuisine,
        diet,
        setDiet,
        time,
        setTime,
        exactRecipes,
        partialRecipes,
        loading,
        error,
        fetchRecipes,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}
