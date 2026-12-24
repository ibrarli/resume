import { Fragment } from 'react';
import { dateRange, displayUrl, toHref } from '../../src/lib/resume';
import type { PersonalInfo, SectionItem } from '../../src/types';
import { contactParts } from './contact';

export function NameBlock({ info }: { info: PersonalInfo }) {
  return (
    <>
      <h1 className="rs-name" data-placeholder={!info.fullName || undefined}>
        {info.fullName || 'Your name'}
      </h1>
      {info.title && <p className="rs-title">{info.title}</p>}
    </>
  );
}

export function Header({ info }: { info: PersonalInfo }) {
  const parts = contactParts(info);
  return (
    <header className="rs-header">
      {info.photo && <img src={info.photo} alt="" className="rs-photo" />}
      <div className="rs-header-text">
        <NameBlock info={info} />
        {parts.length > 0 && (
          <p className="rs-contact">
            {parts.map((part, index) => (
              <Fragment key={part.key}>
                {index > 0 && ' • '}
                <span>{part.node}</span>
              </Fragment>
            ))}
          </p>
        )}
      </div>
    </header>
  );
}

export function ItemHead({ item }: { item: SectionItem }) {
  const dates = dateRange(item);
  return (
    <div className="rs-item">
      {(item.title || dates) && (
        <div className="rs-row">
          <h3>{item.title}</h3>
          {dates && <span className="rs-dates">{dates}</span>}
        </div>
      )}
      {(item.subtitle || item.location) && (
        <div className="rs-row rs-sub">
          <span>{item.subtitle}</span>
          {item.location && <span className="rs-place">{item.location}</span>}
        </div>
      )}
      {item.link?.trim() && (
        <p className="rs-link">
          <a href={toHref(item.link.trim())}>{displayUrl(item.link.trim())}</a>
        </p>
      )}
    </div>
  );
}
