'use client';

import { Photo } from '@/components/ui/Photo';
import { usePublishedGallery, srcFor } from '@/lib/usePublishedGallery';

export function CampusGallery() {
  const { images, loadFailed } = usePublishedGallery();
  if (!images) return <p role="status">{loadFailed ? 'Photographs could not be loaded.' : 'Loading photographs…'}</p>;
  if (!images.length) return <p>No photographs published yet.</p>;

  const [lead, ...others] = images.slice(0, 9);
  return (
    <>
      <div className="grid grid-cols-12 gap-3 md:gap-4">
        <div className="col-span-12 md:col-span-7">
          <Photo src={srcFor(lead)} alt={lead.caption || lead.stem} ratio="3/2" />
        </div>
        <div className="col-span-12 md:col-span-5 grid grid-cols-2 gap-3 md:gap-4">
          {others.slice(0, 4).map(image => (
            <Photo key={image.stem} src={srcFor(image)} alt={image.caption || image.stem} ratio="square" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        {others.slice(4).map(image => (
          <Photo key={image.stem} src={srcFor(image)} alt={image.caption || image.stem} ratio="4/5" />
        ))}
      </div>
    </>
  );
}
