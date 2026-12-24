import { useRef } from 'react';
import { Camera, Plus, Trash } from 'apen-icons';
import { CITIES_DATA } from '../../src/data/cities';
import { SOCIAL_PLATFORMS } from '../../src/data/social';
import { newId, toHref } from '../../src/lib/resume';
import { readPhoto } from '../../src/lib/files';
import { button, cardClass, cn, inputClass } from '../../src/lib/ui';
import type { LinkItem, PersonalInfo } from '../../src/types';
import { Select, TextField } from '../global/Field';

const cities = CITIES_DATA.map((city) => city.value);

interface ProfileCardProps {
  info: PersonalInfo;
  onChange: (changes: Partial<PersonalInfo>) => void;
  onError: (message: string) => void;
}

export function ProfileCard({ info, onChange, onError }: ProfileCardProps) {
  const photoInput = useRef<HTMLInputElement>(null);
  const updateLink = (id: string, changes: Partial<LinkItem>) =>
    onChange({ links: info.links.map((link) => (link.id === id ? { ...link, ...changes } : link)) });

  const changePlatform = (link: LinkItem, platform: string) => {
    const prefix = SOCIAL_PLATFORMS.find((option) => option.value === platform)?.prefix ?? '';
    // Only fill in the address if the person has not typed their own.
    const untouched = !link.url || SOCIAL_PLATFORMS.some((option) => option.prefix === link.url);
    updateLink(link.id, { platform, ...(untouched && { url: prefix }) });
  };

  const addPhoto = async (file?: File) => {
    if (!file) return;
    try {
      onChange({ photo: await readPhoto(file) });
    } catch {
      onError('That photo could not be opened. Try a JPG or PNG.');
    }
  };

  return (
    <section aria-labelledby="profile-heading" className={cn(cardClass, 'flex flex-col gap-5 p-5 sm:p-6')}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="profile-heading" className="text-lg font-bold">
          About you
        </h2>
        <div className="flex items-center gap-2">
          {info.photo && (
            <button type="button" onClick={() => onChange({ photo: undefined })} className={button({ variant: 'ghost', size: 'sm' })}>
              Remove photo
            </button>
          )}
          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            aria-label={info.photo ? 'Change photo' : 'Add a photo'}
            title={info.photo ? 'Change photo' : 'Add a photo (optional)'}
            className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/25"
          >
            {info.photo ? <img src={info.photo} alt="" className="size-full object-cover" /> : <Camera className="size-5" />}
          </button>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              void addPhoto(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" value={info.fullName} onChange={(fullName) => onChange({ fullName })} placeholder="Sara Ahmed" />
        <TextField label="Job title" value={info.title} onChange={(title) => onChange({ title })} placeholder="Product Designer" />
        <TextField label="Email" type="email" autoComplete="email" value={info.email} onChange={(email) => onChange({ email })} placeholder="you@example.com" />
        <TextField label="Phone" type="tel" autoComplete="tel" value={info.phone} onChange={(phone) => onChange({ phone })} placeholder="+92 300 0000000" />
        <TextField label="Location" value={info.location} onChange={(location) => onChange({ location })} options={cities} placeholder="City, Country" />
        <TextField
          label="Website"
          type="url"
          autoComplete="url"
          value={info.website}
          onChange={(website) => onChange({ website })}
          onBlur={() => info.website.trim() && onChange({ website: toHref(info.website.trim()) })}
          placeholder="yoursite.com"
        />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold text-muted-foreground">Profile links</h3>
        {info.links.map((link) => (
          <div key={link.id} className="flex items-center gap-2">
            <Select aria-label="Site" value={link.platform} onChange={(event) => changePlatform(link, event.target.value)} className="w-32 shrink-0 sm:w-40">
              <option value="">Site</option>
              {SOCIAL_PLATFORMS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <input
              aria-label="Profile address"
              value={link.url}
              onChange={(event) => updateLink(link.id, { url: event.target.value })}
              placeholder="linkedin.com/in/you"
              className={inputClass}
            />
            <button
              type="button"
              aria-label="Remove link"
              onClick={() => onChange({ links: info.links.filter((other) => other.id !== link.id) })}
              className={button({ variant: 'ghost', size: 'icon-sm' })}
            >
              <Trash />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange({ links: [...info.links, { id: newId(), platform: '', url: '' }] })}
          className={button({ variant: 'secondary', size: 'sm', className: 'w-fit' })}
        >
          <Plus /> Add a link
        </button>
      </div>
    </section>
  );
}
