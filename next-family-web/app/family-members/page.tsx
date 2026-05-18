import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import PageShell from '@/components/PageShell';
import MemberCard from '@/components/MemberCard';
import type { FamilyMember } from '@/lib/types';

export default async function FamilyMembersPage() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from('family_members').select('*').order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  const members = data as FamilyMember[];

  return (
    <PageShell eyebrow="Directory" title="Family Members" description="Browse approved family member profiles and in-memory records.">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => <MemberCard key={member.id} member={member} />)}
      </div>
    </PageShell>
  );
}
