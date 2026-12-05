import type { ReactNode } from 'react';

const paths = {
  cube: <><path d="m12 2 8.5 5v10L12 22l-8.5-5V7L12 2Z"/><path d="m4 7.5 8 4.7 8-4.7M12 12v9"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  branch: <><path d="M6 4v13a2 2 0 0 0 2 2h9M6 10h11"/><rect x="15" y="7" width="5" height="5" rx="1"/><rect x="15" y="16" width="5" height="5" rx="1"/></>,
  part: <path d="m12 5 7 4v7l-7 4-7-4V9l7-4Zm-7 4 7 4 7-4m-7 4v7"/>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  fit: <path d="M8.5 3.5h-5v5m12-5h5v5m0 7v5h-5m-7 0h-5v-5"/>,
  focus: <><path d="M8 4H4v4m12-4h4v4m0 8v4h-4m-8 0H4v-4"/><circle cx="12" cy="12" r="4"/></>,
  isolate: <><path d="m12 5 7 4v7l-7 4-7-4V9l7-4Z"/><path d="m5 9 7 4 7-4m-7 4v7"/></>,
  slice: <><path d="m12 2 8 4.5v11L12 22l-8-4.5v-11L12 2Z"/><path d="m2 14 20-6" strokeDasharray="3 2"/></>,
  wire: <><path d="m12 2 8 5v10l-8 5-8-5V7l8-5Zm-8 5 8 5 8-5m-8 5v10m0-20v10l-8 5m8-5 8 5"/></>,
  marker: <><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/></>,
  play: <path d="m8 4 12 8-12 8V4Z"/>,
  pause: <><path d="M8 5v14M16 5v14" strokeWidth="3"/></>,
  reset: <><path d="M4 4v6h6"/><path d="M4 10a8 8 0 1 1 .6 6"/></>,
  info: <><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5m0-9v.4"/></>,
  book: <><path d="M5 3.5h13v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 1-2ZM4 17.5h14M8 8h6m-6 3h4"/></>,
  link: <path d="M14 4h6v6m-.5-5.5L10 14m0-9H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>,
  rotate: <><ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(-25 12 12)"/><path d="M12 3v3m0 12v3"/></>,
  panel: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></>,
  flow: <><path d="M4 7h14m-3-3 3 3-3 3M20 17H6m3-3-3 3 3 3"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof paths;

export function ViewerIcon({name, size=18}: {name:IconName; size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function EquipmentIcon({family}: {family:string}) {
  return <svg className="equipment-icon" aria-hidden="true" viewBox="0 0 58 50" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
    {family==='cg6300'?<>
      <path d="m10 14 20-7 16 5v24l-19 7-17-6V14Zm0 0 17 6 19-8M27 20v23"/>
      <path d="m14 17 10 3.5v7L14 24Zm16 6 12-4.5m-5.8 2.2v15.8m-5.6-13.7v16.1"/>
      <path d="m7 28 4.3-1.5 4.6 1.6v9.7l-4.3 1.5L7 37.5V28Zm0 0 4.6 1.6 4.3-1.5m-4.3 1.5v9.7m4.4-9.9 4.3 1.5 4.3-1.5v9.8l-4.3 1.5-4.4-1.5m4.4-8.3v9.8"/>
    </>:family==='verity'?<>
      <path d="m7 9 30-2 11 6v27l-33 4-8-5V9Zm0 0 9 5 32-1M16 14v30"/>
      <path d="m19 17 25-1m-25 6 25-1m-25 14 25-2m-25 5 25-2M11 12v-5"/>
      <path d="m19 25 4-.3v6l-4 .3zM26 24.5l4-.3v6l-4 .3zM33 24l4-.3v6l-4 .3zM40 23.5l4-.3v6l-4 .3z"/>
    </>:<>
      <path d="m8 15 21-8 20 6.5v24L28 45 8 38V15Zm0 0 20 6.8 21-8.3M28 22v23"/>
      <path d="m12 18.5 12 4v7l-12-4v-7Zm19.5 5 13.4-5v15.8l-13.4 5v-15.8Zm5.4-2v15.8m-3.6-5.2 2-.7"/>
      <path d="m6 31 6.5-2.4 6.5 2v8.5L12.5 42 6 39.7V31Zm0 0 6.5 2.2 6.5-2.4m-6.5 2.4V42m7-7.9 3.4 1.1v6.3"/>
    </>}
  </svg>;
}
