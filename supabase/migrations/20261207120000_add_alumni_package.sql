-- Alumni / bundling package: discounted price for participants who joined another Digica bootcamp
ALTER TABLE public.programs
ADD COLUMN IF NOT EXISTS alumni_price integer;

ALTER TABLE public.programs
DROP CONSTRAINT IF EXISTS programs_alumni_price_check;

ALTER TABLE public.programs
ADD CONSTRAINT programs_alumni_price_check
CHECK (alumni_price IS NULL OR alumni_price > 0);

COMMENT ON COLUMN public.programs.alumni_price IS
  'Alumni package price for participants of previous Digica bootcamps (verified manually).';

ALTER TABLE public.program_public_contents
ADD COLUMN IF NOT EXISTS alumni_banner_url text;

COMMENT ON COLUMN public.program_public_contents.alumni_banner_url IS
  'Banner on the public registration page when source=alumni.';

ALTER TABLE public.participants
ADD COLUMN IF NOT EXISTS previous_program text;

COMMENT ON COLUMN public.participants.previous_program IS
  'Alumni registration: previous Digica bootcamp declared by the participant.';

ALTER TABLE public.participants
DROP CONSTRAINT IF EXISTS participants_registration_source_check;

ALTER TABLE public.participants
ADD CONSTRAINT participants_registration_source_check
CHECK (
  registration_source IS NULL
  OR registration_source IN ('workshop_promo', 'social', 'alumni')
);

ALTER TABLE public.participants
DROP CONSTRAINT IF EXISTS participants_selected_package_check;

ALTER TABLE public.participants
ADD CONSTRAINT participants_selected_package_check
CHECK (
  selected_package IS NULL
  OR selected_package IN ('individual', 'bareng_teman', 'social_standard', 'alumni')
);

COMMENT ON COLUMN public.participants.registration_source IS
  'Public registration channel: workshop_promo, social, or alumni.';
