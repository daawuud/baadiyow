import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { getPrivateAccessHeaders, handlePrivateAccessError } from '../utils/auth';

interface Member {
  id: number;
  name: string;
  relationship?: string;
  bio?: string;
  profile_image_url?: string;
  memorial_audio_url?: string;
  birth_date?: string;
  death_date?: string;
  is_alive?: boolean;
  is_root_ancestor?: boolean;
}

interface FamilyRelationship {
  id: number;
  person1_id: number;
  person2_id: number;
  relationship_type: 'parent' | 'child' | 'spouse' | 'sibling' | string;
}

interface TreeFocus {
  personId: number;
  partnerId?: number;
  label: string;
}

interface BranchTheme {
  name: string;
  panel: string;
  card: string;
  border: string;
  label: string;
  accent: string;
  text: string;
}

const branchThemes: BranchTheme[] = [
  {
    name: 'Emerald branch',
    panel: 'border-emerald-200 bg-emerald-50/70',
    card: 'border-emerald-200 bg-emerald-50 text-slate-950',
    border: 'border-emerald-300',
    label: 'bg-emerald-200 text-emerald-950',
    accent: 'text-emerald-700',
    text: 'text-emerald-950'
  },
  {
    name: 'Amber branch',
    panel: 'border-amber-200 bg-amber-50/70',
    card: 'border-amber-200 bg-amber-50 text-slate-950',
    border: 'border-amber-300',
    label: 'bg-amber-200 text-amber-950',
    accent: 'text-amber-700',
    text: 'text-amber-950'
  },
  {
    name: 'Sky branch',
    panel: 'border-sky-200 bg-sky-50/70',
    card: 'border-sky-200 bg-sky-50 text-slate-950',
    border: 'border-sky-300',
    label: 'bg-sky-200 text-sky-950',
    accent: 'text-sky-700',
    text: 'text-sky-950'
  },
  {
    name: 'Rose branch',
    panel: 'border-rose-200 bg-rose-50/70',
    card: 'border-rose-200 bg-rose-50 text-slate-950',
    border: 'border-rose-300',
    label: 'bg-rose-200 text-rose-950',
    accent: 'text-rose-700',
    text: 'text-rose-950'
  },
  {
    name: 'Violet branch',
    panel: 'border-violet-200 bg-violet-50/70',
    card: 'border-violet-200 bg-violet-50 text-slate-950',
    border: 'border-violet-300',
    label: 'bg-violet-200 text-violet-950',
    accent: 'text-violet-700',
    text: 'text-violet-950'
  },
  {
    name: 'Teal branch',
    panel: 'border-teal-200 bg-teal-50/70',
    card: 'border-teal-200 bg-teal-50 text-slate-950',
    border: 'border-teal-300',
    label: 'bg-teal-200 text-teal-950',
    accent: 'text-teal-700',
    text: 'text-teal-950'
  }
];

const getBranchTheme = (index: number) => branchThemes[((index % branchThemes.length) + branchThemes.length) % branchThemes.length];

const FamilyTreePage: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [relationships, setRelationships] = useState<FamilyRelationship[]>([]);
  const [focus, setFocus] = useState<TreeFocus | null>(null);
  const [history, setHistory] = useState<TreeFocus[]>([]);

  useEffect(() => {
    const fetchFamilyTree = async () => {
      try {
        const [membersRes, relationshipsRes] = await Promise.all([
          axios.get('/api/members', { headers: getPrivateAccessHeaders() }),
          axios.get('/api/family-relationships', { headers: getPrivateAccessHeaders() })
        ]);
        setMembers(membersRes.data);
        setRelationships(relationshipsRes.data);
      } catch (error) {
        if (handlePrivateAccessError(error)) return;
        console.error('Error fetching family tree:', error);
      }
    };

    fetchFamilyTree();
  }, []);

  const treeData = useMemo(() => {
    const memberMap = new Map(members.map((member) => [member.id, member]));
    const parentToChildren = new Map<number, number[]>();
    const childIds = new Set<number>();
    const spouseMap = new Map<number, number[]>();

    const addUnique = (map: Map<number, number[]>, key: number, value: number) => {
      const values = map.get(key) || [];
      if (!values.includes(value)) values.push(value);
      map.set(key, values);
    };

    relationships.forEach((relationship) => {
      const person1Id = Number(relationship.person1_id);
      const person2Id = Number(relationship.person2_id);

      if (!memberMap.has(person1Id) || !memberMap.has(person2Id)) return;

      if (relationship.relationship_type === 'parent') {
        addUnique(parentToChildren, person1Id, person2Id);
        childIds.add(person2Id);
      }

      if (relationship.relationship_type === 'child') {
        addUnique(parentToChildren, person2Id, person1Id);
        childIds.add(person1Id);
      }

      if (relationship.relationship_type === 'spouse') {
        addUnique(spouseMap, person1Id, person2Id);
        addUnique(spouseMap, person2Id, person1Id);
      }
    });

    const rootAncestors = members.filter((member) => member.is_root_ancestor);
    if (rootAncestors.length > 0) {
      const rootAncestorIds = rootAncestors.map((member) => member.id);
      const connectedSpouseIds = new Set([...spouseMap.values()].flat());
      const roleBasedSpouses = members.filter((member) => {
        const role = member.relationship?.toLowerCase().trim();
        return (role === 'wife' || role === 'husband') && !member.is_root_ancestor && !connectedSpouseIds.has(member.id);
      });

      roleBasedSpouses.forEach((spouse) => {
        rootAncestorIds.forEach((rootId) => {
          addUnique(spouseMap, rootId, spouse.id);
          addUnique(spouseMap, spouse.id, rootId);
        });
      });
    }

    const roots = rootAncestors.length > 0 ? rootAncestors : members.filter((member) => !childIds.has(member.id));

    return {
      memberMap,
      parentToChildren,
      spouseMap,
      roots: roots.length > 0 ? roots : members
    };
  }, [members, relationships]);

  const formatYears = (member: Member) => {
    const birthYear = member.birth_date ? new Date(member.birth_date).getFullYear() : '';
    const deathYear = member.death_date ? new Date(member.death_date).getFullYear() : '';
    if (birthYear && deathYear) return `${birthYear} - ${deathYear}`;
    if (birthYear) return `Born ${birthYear}`;
    if (deathYear) return `Passed ${deathYear}`;
    return '';
  };

  const getMember = (id?: number) => (id ? treeData.memberMap.get(id) : undefined);

  const getChildren = (parentId: number) => {
    return (treeData.parentToChildren.get(parentId) || [])
      .map((id) => treeData.memberMap.get(id))
      .filter((member): member is Member => Boolean(member));
  };

  const getSpouses = (personId: number) => {
    return (treeData.spouseMap.get(personId) || [])
      .map((id) => treeData.memberMap.get(id))
      .filter((member): member is Member => Boolean(member));
  };

  const getSharedChildren = (personId: number, partnerId: number) => {
    const partnerChildren = new Set(treeData.parentToChildren.get(partnerId) || []);
    return getChildren(personId).filter((child) => partnerChildren.has(child.id));
  };

  const openFocus = (nextFocus: TreeFocus) => {
    if (focus) setHistory([...history, focus]);
    setFocus(nextFocus);
  };

  const goBack = () => {
    const previous = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setFocus(previous || null);
  };

  const resetTree = () => {
    setFocus(null);
    setHistory([]);
  };

  const renderMemberCard = (
    member: Member,
    options: { tone?: 'ancestor' | 'member' | 'memory'; actionLabel?: string; branchTheme?: BranchTheme; onClick?: () => void } = {}
  ) => {
    const tone = options.tone || (member.is_alive === false ? 'memory' : 'member');
    const branchTheme = options.branchTheme;
    const cardToneClass = tone === 'ancestor'
      ? 'border-amber-200 bg-emerald-950 text-white'
      : branchTheme
        ? branchTheme.card
        : tone === 'memory'
          ? 'border-amber-200 bg-amber-50 text-slate-950'
          : 'border-emerald-100 bg-white text-slate-950';
    const relationshipClass = tone === 'ancestor' ? 'text-amber-200' : branchTheme?.accent || 'text-emerald-700';

    return (
      <article
        key={member.id}
        onClick={options.onClick}
        onKeyDown={(event) => {
          if (!options.onClick) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            options.onClick();
          }
        }}
        role={options.onClick ? 'button' : undefined}
        tabIndex={options.onClick ? 0 : undefined}
        className={`group w-full rounded-lg border p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${cardToneClass}`}
      >
        <div className="flex items-center gap-4">
          <div className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-full border-2 ${tone === 'ancestor' ? 'border-amber-200 bg-white/15' : branchTheme ? `${branchTheme.border} bg-white` : 'border-transparent bg-emerald-50'}`}>
            {member.profile_image_url ? (
              <img src={member.profile_image_url} alt={member.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-bold">
                {member.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold">{member.is_alive === false ? `Late ${member.name}` : member.name}</h3>
            <p className={`mt-1 text-sm font-semibold ${relationshipClass}`}>
              {member.relationship || 'Family member'}
            </p>
            {formatYears(member) && (
              <p className={`mt-1 text-xs font-bold ${tone === 'ancestor' ? 'text-emerald-50' : 'text-slate-500'}`}>
                {formatYears(member)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          {member.is_root_ancestor && (
            <span className={tone === 'ancestor' ? 'rounded-full bg-amber-200 px-3 py-1 text-emerald-950' : 'rounded-full bg-emerald-100 px-3 py-1 text-emerald-800'}>
              Main ancestor
            </span>
          )}
          {member.is_alive === false && (
            <span className={tone === 'ancestor' ? 'rounded-full bg-white/15 px-3 py-1 text-amber-100' : 'rounded-full bg-amber-200 px-3 py-1 text-amber-900'}>
              In memory
            </span>
          )}
          {options.actionLabel && (
            <span className={tone === 'ancestor' ? 'rounded-full bg-white/15 px-3 py-1 text-white' : branchTheme ? `rounded-full px-3 py-1 ${branchTheme.label}` : 'rounded-full bg-slate-100 px-3 py-1 text-slate-700'}>
              {options.actionLabel}
            </span>
          )}
        </div>

        {member.is_alive === false && member.memorial_audio_url && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-white/70 p-2" onClick={(event) => event.stopPropagation()}>
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-900">Memorial audio</p>
            <audio controls loop src={member.memorial_audio_url} className="w-full">
              Your browser does not support audio playback.
            </audio>
          </div>
        )}
      </article>
    );
  };

  const renderAncestorOverview = () => (
    <div className="space-y-8">
      {treeData.roots.map((ancestor) => {
        const spouses = getSpouses(ancestor.id);
        const children = getChildren(ancestor.id);
        const spouseChildIds = new Set(spouses.flatMap((spouse) => getSharedChildren(ancestor.id, spouse.id).map((child) => child.id)));
        const unassignedChildren = children.filter((child) => !spouseChildIds.has(child.id));

        return (
          <section key={ancestor.id} className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="mx-auto max-w-md">
              {renderMemberCard(ancestor, {
                tone: 'ancestor',
                actionLabel: 'View all children',
                onClick: () => openFocus({ personId: ancestor.id, label: ancestor.name })
              })}
            </div>

            {spouses.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xl font-bold text-slate-950">Wives and family branches</h2>
                <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {spouses.map((spouse, spouseIndex) => {
                    const sharedChildren = getSharedChildren(ancestor.id, spouse.id);
                    const branchTheme = getBranchTheme(spouseIndex);
                    return (
                      <article key={spouse.id} className={`rounded-lg border p-4 ${branchTheme.panel}`}>
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${branchTheme.label}`}>
                            {branchTheme.name}
                          </span>
                          <span className={`text-xs font-bold ${branchTheme.text}`}>Mother branch</span>
                        </div>
                        {renderMemberCard(spouse, {
                          branchTheme,
                          actionLabel: `${sharedChildren.length} children`,
                          onClick: () => openFocus({ personId: ancestor.id, partnerId: spouse.id, label: spouse.name })
                        })}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {unassignedChildren.length > 0 && (
              <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h2 className="text-lg font-bold text-slate-900">Children with mother not assigned</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {unassignedChildren.map((child) => renderMemberCard(child, {
                    actionLabel: 'View descendants',
                    onClick: () => openFocus({ personId: child.id, label: child.name })
                  }))}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );

  const renderFocusView = () => {
    if (!focus) return null;

    const person = getMember(focus.personId);
    const partner = getMember(focus.partnerId);
    if (!person) return null;

    const spouses = partner ? [partner] : getSpouses(person.id);
    const children = partner ? getSharedChildren(person.id, partner.id) : getChildren(person.id);
    const partnerBranchTheme = partner ? getBranchTheme(getSpouses(person.id).findIndex((spouse) => spouse.id === partner.id)) : undefined;
    const spouseChildIds = new Set(spouses.flatMap((spouse) => getSharedChildren(person.id, spouse.id).map((child) => child.id)));
    const unassignedChildren = partner ? [] : children.filter((child) => !spouseChildIds.has(child.id));

    return (
      <section className="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-wrap gap-3">
          <button type="button" onClick={goBack} className="rounded-full bg-slate-100 px-5 py-2 font-bold text-slate-700 hover:bg-slate-200">
            Back
          </button>
          <button type="button" onClick={resetTree} className="rounded-full bg-emerald-700 px-5 py-2 font-bold text-white hover:bg-emerald-800">
            Back to ancestor
          </button>
        </div>

        <div className={`grid gap-4 ${partner ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {renderMemberCard(person, { tone: person.is_root_ancestor ? 'ancestor' : undefined })}
          {partner && renderMemberCard(partner, { branchTheme: partnerBranchTheme })}
        </div>

        {partner && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-slate-950">Children of this family</h2>
            {children.length === 0 ? (
              <p className="mt-4 rounded-lg bg-amber-50 p-4 font-semibold text-amber-900">No children are linked to both parents yet.</p>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {children.map((child) => renderMemberCard(child, {
                  branchTheme: partnerBranchTheme,
                  actionLabel: getChildren(child.id).length > 0 || getSpouses(child.id).length > 0 ? 'View descendants' : 'No descendants yet',
                  onClick: () => openFocus({ personId: child.id, label: child.name })
                }))}
              </div>
            )}
          </div>
        )}

        {!partner && spouses.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-slate-950">Family branches</h2>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {spouses.map((spouse, spouseIndex) => {
                const sharedChildren = getSharedChildren(person.id, spouse.id);
                const branchTheme = getBranchTheme(spouseIndex);
                return (
                  <article key={spouse.id} className={`rounded-lg border p-4 ${branchTheme.panel}`}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${branchTheme.label}`}>
                        {branchTheme.name}
                      </span>
                      <span className={`text-xs font-bold ${branchTheme.text}`}>Mother branch</span>
                    </div>
                    {renderMemberCard(spouse, {
                      branchTheme,
                      actionLabel: `${sharedChildren.length} children`,
                      onClick: () => openFocus({ personId: person.id, partnerId: spouse.id, label: spouse.name })
                    })}
                    {sharedChildren.length > 0 && (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {sharedChildren.map((child) => renderMemberCard(child, {
                          branchTheme,
                          actionLabel: 'View descendants',
                          onClick: () => openFocus({ personId: child.id, label: child.name })
                        }))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {!partner && unassignedChildren.length > 0 && (
          <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-lg font-bold text-slate-900">Children with other parent not assigned</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {unassignedChildren.map((child) => renderMemberCard(child, {
                actionLabel: 'View descendants',
                onClick: () => openFocus({ personId: child.id, label: child.name })
              }))}
            </div>
          </div>
        )}
      </section>
    );
  };

  const breadcrumbLabels = ['Ancestor', ...history.map((item) => item.label), ...(focus ? [focus.label] : [])];

  return (
    <main className="bg-[#f6f1e8]">
      <section className="bg-emerald-950 px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-wide text-amber-200">Family tree</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Family Tree</h1>
          <p className="mt-5 max-w-3xl text-lg text-emerald-50">
            Start from the main ancestor, choose a wife or branch, then move generation by generation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Members</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{members.length}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Relationships</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{relationships.length}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Root branches</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{treeData.roots.length}</p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 text-sm font-semibold text-slate-600">
          {breadcrumbLabels.map((label, index) => (
            <span key={`${label}-${index}`} className="rounded-full bg-white px-4 py-2 shadow-sm">
              {label}
            </span>
          ))}
        </div>

        {members.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-slate-950">No family members yet</h2>
            <p className="mt-3 text-slate-600">Add members in Admin first, then connect them in Admin Family Tree.</p>
          </div>
        ) : focus ? renderFocusView() : renderAncestorOverview()}
      </section>
    </main>
  );
};

export default FamilyTreePage;
