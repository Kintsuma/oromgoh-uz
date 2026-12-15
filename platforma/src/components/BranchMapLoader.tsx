'use client';
import dynamic from 'next/dynamic';
export type MapPoint = { name: string; lat: number; lng: number; href: string; address: string };
const BranchMap = dynamic(() => import('./BranchMap'), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line/40" /> });
export function BranchMapLoader({ points }: { points: MapPoint[] }) { return <BranchMap points={points} />; }
