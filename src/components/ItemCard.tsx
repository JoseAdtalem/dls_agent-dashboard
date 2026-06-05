"use client";

import { useState } from "react";
import type { PortfolioItem } from "@/types/item";
import { getInstitutionIconSrc } from "@/lib/institutionIcons";

type ItemCardProps = {
  item: PortfolioItem;
};

export default function ItemCard({ item }: ItemCardProps) {
  const iconSrc = getInstitutionIconSrc(item.institution, item.institutionIcon);
  const [iconFailed, setIconFailed] = useState(false);

  return (
    <article className="card" aria-label={`${item.title}, ${item.institution}`}>
      <div className="card-media">
        <img src={item.image} alt="" className="card-image" />
        <div className="card-institution-badge" title={item.institution}>
          {!iconFailed ? (
            <img
              src={iconSrc}
              alt=""
              className="card-institution-icon"
              onError={() => setIconFailed(true)}
            />
          ) : (
            <span className="card-institution-fallback" aria-hidden="true">
              {item.icon}
            </span>
          )}
        </div>
      </div>

      <div className="card-body">
        <div className="card-copy">
          <p className="sr-only">{item.institution}</p>
          <h3 className="card-title">{item.title}</h3>
          <p className="card-short">{item.shortDescription}</p>
          <p className="card-description">{item.description}</p>
          <div className="card-tags">
            <span className="tag category-tag">{item.role}</span>
            <span className="tag category-tag">{item.type}</span>
            {item.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="card-actions">
          <a className="btn btn-secondary" href={item.learnMoreUrl} target="_blank" rel="noreferrer">
            Learn more
          </a>
          <a className="btn btn-primary" href={item.openUrl} target="_blank" rel="noreferrer">
            Open
          </a>
        </div>
      </div>
    </article>
  );
}
