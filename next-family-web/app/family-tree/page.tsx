import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import PageShell from '@/components/PageShell';
import type { FamilyMember, FamilyRelationship } from '@/lib/types';

export default async function FamilyTreePage() {
  await requireUser();
  const supabase = await createClient();
  const [{ data: members }, { data: relationships }] = await Promise.all([
    supabase.from('family_members').select('*').order('created_at'),
    supabase.from('family_relationships').select('*')
  ]);

  const memberList = (members || []) as FamilyMember[];
  const relationshipList = (relationships || []) as FamilyRelationship[];
  const parentIds = new Set(relationshipList.filter((item) => item.relationship_type === 'parent').map((item) => item.person_id));
  const rootMembers = memberList.filter((member) => parentIds.has(member.id));

  return (
    <PageShell eyebrow="Family tree" title="Family Tree" description="A clean starting point for visualizing family generations and relationships.">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">Root branches</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {(rootMembers.length > 0 ? rootMembers : memberList).map((member) => (
            <div key={member.id} className="rounded-lg border border-emerald-100 p-4">
              <h3 className="font-bold">{member.full_name}</h3>
              <p className="text-sm text-slate-600">{member.role || 'Family member'}</p>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
