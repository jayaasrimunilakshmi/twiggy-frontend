import { ALLERGEN_SAFETY_DISCLAIMER, type DishDto } from '@twiggy/shared';
import { AlertCircle, Flame, ShieldAlert, ShieldCheck } from 'lucide-react';

export function DietBadge({ vegType, jainFriendly }: Pick<DishDto, 'vegType' | 'jainFriendly'>) {
  const badgeConfig =
    vegType === 'veg'
      ? {
          label: jainFriendly ? 'Jain & Veg' : 'Pure Veg',
          classes: 'border-[#B6E2C8] bg-[#ECFDF3] text-[#1D6A46]',
        }
      : vegType === 'egg'
        ? {
            label: 'Contains Egg',
            classes: 'border-[#FCD38D] bg-[#FFFBEB] text-[#9A5804]',
          }
        : {
            label: 'Non-Veg',
            classes: 'border-[#FECACA] bg-[#FEF2F2] text-[#B42318]',
          };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeConfig.classes}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          vegType === 'veg'
            ? 'bg-[#1D6A46]'
            : vegType === 'egg'
              ? 'bg-[#B45309]'
              : 'bg-[#B42318]'
        }`}
        aria-hidden="true"
      />
      {badgeConfig.label}
    </span>
  );
}

export function SpiceBadge({ spiceLevel }: { spiceLevel: number }) {
  const label = spiceLevel === 0 ? 'Unspiced / Mild (0/5)' : `Spice ${spiceLevel}/5`;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FAF6F1] px-2.5 py-0.5 text-xs font-medium text-[#5C524B]">
      <Flame className="h-3.5 w-3.5 text-[#C8431F]" aria-hidden="true" />
      {label}
    </span>
  );
}

export function AllergenMetadataChips({
  allergens,
  ingredientsAvailable,
  allergenMetadataStatus,
}: Pick<DishDto, 'allergens' | 'ingredientsAvailable' | 'allergenMetadataStatus'>) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
      {allergens.length > 0 ? (
        allergens.map((a) => (
          <span
            key={a}
            className="inline-flex items-center gap-1 rounded-md border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 font-medium text-[#9A3412]"
          >
            <AlertCircle className="h-3 w-3" aria-hidden="true" />
            Contains {a.replace('_', ' ')}
          </span>
        ))
      ) : (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#FCD38D] bg-[#FEF9EC] px-2 py-0.5 font-medium text-[#854D0E]">
          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          None declared in 7 tracked tags (not allergen-free verified)
        </span>
      )}

      {!ingredientsAvailable && (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 font-medium text-[#4B5563]">
          {allergenMetadataStatus} · Ingredients unavailable
        </span>
      )}
    </div>
  );
}

export function AllergenSafetyBanner({ customText }: { customText?: string }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-[#F6D48B] bg-[#FEF8EA] p-4 text-sm text-[#6B4206]"
    >
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5804]" aria-hidden="true" />
      <div>
        <p className="font-semibold">Allergen &amp; Ingredient Transparency Notice</p>
        <p className="mt-1 leading-relaxed">{customText ?? ALLERGEN_SAFETY_DISCLAIMER}</p>
      </div>
    </div>
  );
}

export function UntrustedDescriptionNotice({ description }: { description: string }) {
  return (
    <div className="rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] p-3.5 text-sm text-[#49403A]">
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#73675E] uppercase">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Merchant Description (Untrusted Third-Party Text)
      </div>
      <p className="leading-relaxed">{description}</p>
    </div>
  );
}
