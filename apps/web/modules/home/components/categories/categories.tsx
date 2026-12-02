'use client';

import { useCategories } from '@/modules/categories/src/hooks/use-categories';
import { Typography } from '@/modules/cores/components/ui/typography/typography';

export function Categories() {
  const { data: categories } = useCategories();
  return (
    <section>
      <div className="flex flex-col gap-12">
        <header className="flex flex-col gap-2">
          <Typography as="h2" variant="h2" color="textPrimary">
            Explorer nos cafés par mouture
          </Typography>
          <Typography as="p" variant="bodyBase" color="muted">
            Du grain fraîchement torréfié à la mouture adaptée à votre machine, trouvez votre rituel
            idéal.
          </Typography>
        </header>
        <main className="grid grid-cols-3 gap-4">
          {categories?.map((category) => {
            const imageUrl = category.images?.[0]?.url;
            return (
              <div
                key={category.id}
                className="flex flex-col gap-2 items-start justify-between h-45 p-6 rounded-3xl bg-caramel bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(184,130,77,0) -15.56%, rgba(46,21,8,0.83) 64.44%)${imageUrl ? `, url('${imageUrl}')` : ''}`,
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7 shrink-0 aspect-square"
                >
                  <path
                    d="M25.2738 2.72622C23.0191 0.467398 19.7037 -0.431824 15.9467 0.194131C12.3243 0.798548 8.6952 2.76391 5.72973 5.72946C2.76426 8.69501 0.798942 12.3255 0.194541 15.9467C-0.431399 19.7037 0.463762 23.0152 2.72657 25.2741C4.51554 27.0644 6.9668 28 9.77613 28C10.5394 27.9978 11.3011 27.933 12.0537 27.8062C15.6761 27.2017 19.3052 25.2364 22.2707 22.2708C25.2362 19.3053 27.2015 15.6747 27.8059 12.0536C28.4318 8.29655 27.5326 4.98101 25.2738 2.72622ZM7.25218 7.25194C10.5757 3.92967 14.6733 2.14469 18.1933 2.14469C19.548 2.12404 20.8875 2.43213 22.097 3.04256C20.5884 3.5689 19.1765 4.33926 17.9174 5.32293C15.3329 7.36367 13.6596 10.2121 12.9449 13.7888C11.6364 20.3283 6.92776 22.5629 3.86133 23.3249C0.634717 19.487 2.0737 12.4319 7.25218 7.25194ZM20.7482 20.7483C16.0786 25.4168 9.88381 27.0456 5.89799 24.9577C7.40823 24.4314 8.82199 23.6611 10.083 22.6774C12.6676 20.6366 14.3408 17.7882 15.0556 14.2115C16.364 7.67194 21.0727 5.43735 24.1391 4.67543C27.3657 8.51328 25.9267 15.5684 20.7482 20.7483Z"
                    fill="white"
                  />
                </svg>
                <div className="flex flex-col gap-1">
                  <Typography as="h3" variant="h4" color="white">
                    {category.name}
                  </Typography>
                  <Typography as="p" variant="bodySmall" color="white">
                    {category.productCount} références
                  </Typography>
                </div>
              </div>
            );
          })}
        </main>
      </div>
    </section>
  );
}
