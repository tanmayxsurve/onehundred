import { Space } from '@/lib/spaces';
import SpaceCard from './SpaceCard';

interface GridProps {
  spaces: Space[];
}

export default function Grid({ spaces }: GridProps) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-3 md:gap-4">
        {spaces.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </div>
    </div>
  );
}
