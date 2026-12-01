import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { TextArea } from '@/components/forms/TextArea';
import { useToast } from '@/hooks/useToast';
import type { UserProfile } from '@/types/api';
import { getApiError } from '@/utils/apiError';
import { splitSkills } from '@/utils/format';
import { ABOUT_MAX, profileSchema } from '../schemas/profileSchema';
import type { ProfileFormValues } from '../schemas/profileSchema';
import { useUpdateMyProfileMutation } from '../services/profileApi';

export function EditProfileModal({ open, onClose, profile }: { open: boolean; onClose: () => void; profile: UserProfile }) {
  const toast = useToast();
  const [update, { isLoading }] = useUpdateMyProfileMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: { aboutMe: profile.aboutMe, skills: profile.skillsText } });

  useEffect(() => {
    if (open) reset({ aboutMe: profile.aboutMe, skills: profile.skillsText });
  }, [open, profile.aboutMe, profile.skillsText, reset]);

  const aboutMe = watch('aboutMe') ?? '';
  const skills = splitSkills(watch('skills') ?? '');

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await update(values).unwrap();
      toast.success('Profile updated', 'Your About me and skills are saved.');
      onClose();
    } catch (err) {
      const e = getApiError(err);
      if (e.details) Object.entries(e.details).forEach(([k, m]) => setError(k as keyof ProfileFormValues, { message: m }));
      else toast.error('Could not save your profile', e.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} label="Edit About me and skills" className="max-w-[620px]">
      <h2 className="pr-10 text-h2 text-ink">Edit About me &amp; skills</h2>
      <p className="mt-1 text-small text-ink-secondary">Everything else on your profile is managed by an admin.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-5">
        <TextArea label="About me" rows={5} counter={{ value: aboutMe.length, max: ABOUT_MAX }} error={errors.aboutMe?.message} {...register('aboutMe')} />
        <div>
          <TextArea label="Skills (comma separated)" rows={2} placeholder="React, TypeScript, Mentoring" error={errors.skills?.message} {...register('skills')} />
          {skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Skills preview">
              {skills.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" loading={isLoading}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
