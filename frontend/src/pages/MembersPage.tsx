import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { getPrivateAccessHeaders, handlePrivateAccessError } from '../utils/auth';

interface Member {
  id: number;
  name: string;
  email?: string;
  relationship?: string;
  bio?: string;
  profile_image_url?: string;
  memorial_audio_url?: string;
  birth_date?: string;
  death_date?: string;
  is_alive?: boolean;
  is_root_ancestor?: boolean;
}

const MembersPage: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await axios.get('/api/members', {
          headers: getPrivateAccessHeaders()
        });
        setMembers(response.data);
      } catch (error) {
        if (handlePrivateAccessError(error)) return;
        console.error('Error fetching members:', error);
      }
    };

    fetchMembers();
  }, []);

  const livingMembers = useMemo(() => members.filter((member) => member.is_alive !== false), [members]);
  const deceasedMembers = useMemo(() => members.filter((member) => member.is_alive === false), [members]);

  const formatYears = (member: Member) => {
    const birthYear = member.birth_date ? new Date(member.birth_date).getFullYear() : '';
    const deathYear = member.death_date ? new Date(member.death_date).getFullYear() : '';
    if (birthYear && deathYear) return `${birthYear} - ${deathYear}`;
    if (birthYear) return `Born ${birthYear}`;
    if (deathYear) return `Passed ${deathYear}`;
    return '';
  };

  const renderMemberCard = (member: Member) => (
    <article
      key={member.id}
      className={`group overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
        member.is_alive === false
          ? 'border-amber-200 bg-amber-50 hover:border-amber-300'
          : 'border-slate-200 bg-white hover:border-emerald-200'
      }`}
    >
      {member.profile_image_url ? (
        <button
          type="button"
          onClick={() => setSelectedMember(member)}
          className="relative block h-56 w-full overflow-hidden text-left"
          aria-label={`Open full image for ${member.name}`}
        >
          <img
            src={member.profile_image_url}
            alt={member.name}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${member.is_alive === false ? 'grayscale-[35%]' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-90"></div>
          <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-900 opacity-0 shadow-sm transition-all group-hover:opacity-100">
            Click to view full image
          </div>
        </button>
      ) : (
        <div className={`flex h-56 items-center justify-center text-4xl font-bold transition-colors ${
          member.is_alive === false ? 'bg-amber-900 text-amber-100' : 'bg-emerald-900 text-amber-200 group-hover:bg-emerald-800'
        }`}>
          {member.name.slice(0, 1)}
        </div>
      )}
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-xl font-bold text-emerald-900 transition-colors group-hover:text-emerald-700">
            {member.is_alive === false ? `Late ${member.name}` : member.name}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {member.is_root_ancestor && <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">Ancestor</span>}
            {member.is_alive === false && <span className="rounded-full bg-amber-200 px-3 py-1 text-amber-900">In memory</span>}
          </div>
        </div>
        {member.relationship && <p className="mt-1 font-semibold text-slate-500">{member.relationship}</p>}
        {formatYears(member) && <p className="mt-2 text-sm font-bold text-slate-600">{formatYears(member)}</p>}
        {member.bio && <p className="mt-4 line-clamp-4 leading-relaxed text-slate-700">{member.bio}</p>}
        {member.email && <p className="mt-4 text-sm text-slate-500">{member.email}</p>}
        {member.is_alive === false && member.memorial_audio_url && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-white/70 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-900">Memorial audio</p>
            <audio controls loop src={member.memorial_audio_url} className="w-full">
              Your browser does not support audio playback.
            </audio>
          </div>
        )}
      </div>
    </article>
  );

  return (
    <main className="bg-[#f6f1e8]">
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Directory</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">Family Members</h1>
        <p className="mt-4 max-w-3xl text-slate-700">
          Browse living family members and a respectful in-memory list for loved ones who have passed away.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Living members</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{livingMembers.length}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">In memory</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{deceasedMembers.length}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Main ancestors</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{members.filter((member) => member.is_root_ancestor).length}</p>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-950">Living Family Members</h2>
          {livingMembers.length === 0 ? (
            <p className="mt-4 rounded-lg bg-white p-6 text-slate-600 shadow-sm">No living members have been added yet.</p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {livingMembers.map(renderMemberCard)}
            </div>
          )}
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-bold text-slate-950">In Memory</h2>
          {deceasedMembers.length === 0 ? (
            <p className="mt-4 rounded-lg bg-white p-6 text-slate-600 shadow-sm">No deceased family members have been marked yet.</p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {deceasedMembers.map(renderMemberCard)}
            </div>
          )}
        </section>
      </section>

      {selectedMember?.profile_image_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div className="relative max-h-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 px-4 py-2 font-bold text-slate-900 shadow-lg hover:bg-white"
            >
              Close
            </button>
            <img
              src={selectedMember.profile_image_url}
              alt={selectedMember.name}
              className="max-h-[86vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 rounded-2xl bg-white p-4 shadow-lg">
              <h2 className="text-xl font-bold text-emerald-900">{selectedMember.is_alive === false ? `Late ${selectedMember.name}` : selectedMember.name}</h2>
              {selectedMember.relationship && <p className="font-semibold text-slate-500">{selectedMember.relationship}</p>}
              {formatYears(selectedMember) && <p className="mt-1 text-sm font-bold text-slate-600">{formatYears(selectedMember)}</p>}
              {selectedMember.is_alive === false && selectedMember.memorial_audio_url && (
                <audio controls loop src={selectedMember.memorial_audio_url} className="mt-4 w-full">
                  Your browser does not support audio playback.
                </audio>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MembersPage;
