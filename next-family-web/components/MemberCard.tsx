import Link from 'next/link';
import type { FamilyMember } from '@/lib/types';

export default function MemberCard({ member }: { member: FamilyMember }) {
  const years = [member.birth_date?.slice(0, 4), member.death_date?.slice(0, 4)].filter(Boolean).join(' - ');

  return (
    <Link href={`/family-members/${member.id}`} className="group overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex h-56 items-center justify-center bg-emerald-950 text-5xl font-bold text-family-gold">
        {member.profile_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={member.profile_image_url} alt={member.full_name} className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          member.full_name.charAt(0)
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-950">{member.is_living ? member.full_name : `Late ${member.full_name}`}</h2>
          {!member.is_living && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">In memory</span>}
        </div>
        {member.role && <p className="mt-1 font-semibold text-emerald-700">{member.role}</p>}
        {years && <p className="mt-2 text-sm font-bold text-slate-500">{years}</p>}
        {member.bio && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-700">{member.bio}</p>}
      </div>
    </Link>
  );
}
