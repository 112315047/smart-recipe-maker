import RecipeCard from "./RecipeCard";

export default function RecipeList({
  recipes,
  onViewDetails,
  showMissing,
  cardClassName,
  titleClassName,
  buttonClassName,
  missingClassName,
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.idMeal}
          recipe={recipe}
          onViewDetails={onViewDetails}
          showMissing={showMissing}
          cardClassName={cardClassName}
          titleClassName={titleClassName}
          buttonClassName={buttonClassName}
          missingClassName={missingClassName}
        />
      ))}
    </div>
  );
}
