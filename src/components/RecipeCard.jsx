export default function RecipeCard({
  recipe,
  onViewDetails,
  showMissing,
  cardClassName,
  titleClassName,
  buttonClassName,
  missingClassName,
}) {
  return (
    <div className={cardClassName}>
      <img
        src={recipe.strMealThumb}
        alt={recipe.strMeal}
        className="w-full h-40 object-cover rounded-lg"
      />
      <h3 className={`${titleClassName} mt-3 text-lg`}>{recipe.strMeal}</h3>

      {showMissing && recipe.missing && (
        <p className={`${missingClassName} mt-2 text-sm`}>
          Missing: {recipe.missing.join(", ")}
        </p>
      )}

      <button
        onClick={() => onViewDetails(recipe)}
        className={buttonClassName}
      >
        View Details
      </button>
    </div>
  );
}
