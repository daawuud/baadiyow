export type Role = 'admin' | 'family';

export interface FamilyMember {
  id: string;
  full_name: string;
  slug: string;
  role: string | null;
  bio: string | null;
  birth_date: string | null;
  death_date: string | null;
  is_living: boolean;
  profile_image_url: string | null;
  created_at: string;
}

export interface FamilyRelationship {
  id: string;
  person_id: string;
  related_person_id: string;
  relationship_type: 'parent' | 'child' | 'spouse' | 'sibling';
}

export interface FamilyEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
}

export interface FamilyNews {
  id: string;
  title: string;
  slug: string;
  body: string;
  published_at: string | null;
}

export interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
  caption: string | null;
}
