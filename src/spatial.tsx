import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function SpatialShell({children}:{children:ReactNode}) {
 return <div className="shell">{children}</div>;
}

export function GlassSidebar({children}:{children:ReactNode}) {
 return <aside className="sidebar">{children}</aside>;
}

export function GlassPanel({as:Tag='section',className='',children}:{
 as?:'section'|'article'; className?:string; children:ReactNode;
}) {
 return <Tag className={`panel ${className}`}>{children}</Tag>;
}

export function CoralFeaturePanel({children}:{children:ReactNode}) {
 return <section className="panel studio-feature" aria-labelledby="studio-week">{children}</section>;
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & {tone?:'primary'|'secondary'|'icon-button'};
type LinkProps = ComponentPropsWithoutRef<typeof Link> & {tone?:'primary'|'secondary'|'icon-button'};
export function GlassButton(props:ButtonProps|LinkProps) {
 if('to' in props){
  const {tone='secondary',className='',...link}=props;
  return <Link className={`${tone} ${className}`} {...link}/>;
 }
 const {tone='secondary',className='',...button}=props;
 return <button className={`${tone} ${className}`} {...button}/>;
}
