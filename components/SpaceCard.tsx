import { Space } from '@/lib/spaces';

interface SpaceCardProps {
  space: Space;
}

export default function SpaceCard({ space }: SpaceCardProps) {
  const isAvailable = space.status === 'available';

  return (
    <div
      className={`
        relative p-4 rounded-lg border-2 transition-all duration-200
        ${isAvailable
          ? 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-md'
          : 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-300 hover:border-blue-500'
        }
      `}
    >
      {/* Space Number */}
      <div className="text-sm font-mono font-bold text-gray-500 mb-2">
        #{space.number}
      </div>

      {/* Price */}
      <div className="text-xl font-bold text-gray-900 mb-2">
        ${space.price}
      </div>

      {/* Status */}
      {isAvailable ? (
        <div className="text-xs font-semibold text-green-600 uppercase tracking-wide">
          Available
        </div>
      ) : (
        <div className="mt-2 space-y-1">
          <div className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
            Claimed
          </div>

          {space.owner_name && (
            <div className="text-sm font-semibold text-gray-900">
              {space.owner_link ? (
                <a
                  href={space.owner_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 underline"
                >
                  {space.owner_name}
                </a>
              ) : (
                space.owner_name
              )}
            </div>
          )}

          {space.owner_description && (
            <p className="text-xs text-gray-600 line-clamp-2">
              {space.owner_description}
            </p>
          )}
        </div>
      )}

      {/* Hover effect overlay */}
      <div className="absolute inset-0 rounded-lg bg-blue-500 opacity-0 hover:opacity-5 transition-opacity pointer-events-none" />
    </div>
  );
}
