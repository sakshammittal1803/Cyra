import RemedyCard from './RemedyCard';

const RemedyRecommendations = ({ remedies, title = "Recommended Remedies" }) => {
  if (!remedies || remedies.length === 0) return null;

  return (
    <div className="my-4">
      <h4 className="text-sm font-medium text-cyra-text mb-3">{title}</h4>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {remedies.map((remedy, index) => (
          <div key={index} className="flex-shrink-0">
            <RemedyCard remedy={remedy} />
          </div>
        ))}
      </div>
      <p className="text-xs text-cyra-muted mt-2 italic">
        💡 Tap any remedy card to view the complete recipe and instructions
      </p>
    </div>
  );
};

export default RemedyRecommendations;