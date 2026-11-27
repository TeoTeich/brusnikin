export interface Person {
  id: string;
  profile_id: string;
  full_name: string;
  avatar: string;
  image: string;
  avatar_thumb: string;
  image_thumb: string;
  work_description: string;
  preview_text: string;
}

export interface Section {
  title: string;
  description: string;
  team_members: Person[];
}

export interface HistorySection {
  title: string;
  description: string;
  phone: string;
  email: string;
  facebook: string;
  instagram: string;
  twitter: string | null;
}

export interface BrusnikinSection {
  id: string;
  profile_id: string;
  full_name: string;
  avatar: string;
  image: string;
  avatar_thumb: string;
  image_thumb: string;
  work_description: string;
  preview_text: string;
}

export interface TheaterData {
  description: string;
  image: string;
  image_thumb: string;
  history_section: HistorySection;
  brusnikin_section: BrusnikinSection;
  masters_section: Section;
  main_section: Section;
  second_course_section: Partial<Section>;
  junior_course_section: Section;
}

export interface Actor {
  id: string;
  profile_id: string;
  full_name: string;
  avatar: string;
  image: string;
  avatar_thumb: string;
  image_thumb: string;
  work_description: string;
  preview_text: string;
}

export interface ImagePair {
  image: string;
  image_thumb: string;
}

export interface PerformancePreview {
  id: string;
  name: string;
  title: string;
  directors: string[] | null;
  image: string;
  image_thumb: string;
  upcoming_dates: string[] | null;
}

export interface PerformanceSchedule {
  id: number;
  release_date: string;
  place: string;
  time: string;
  url: string;
  code: string | null;
  intickets_code: string;
  edinoepole: boolean;
}

export interface Performance {
  id: string;
  name: string;
  title: string;
  duration: number;
  directors: string[];
  age_limit: number;
  image: string;
  image_thumb: string;
  /** Additional gallery images; empty in this payload. */
  images: string[];
  description: string;
  performance_sponsors: unknown[];
  share: ShareInfo;
  sponsor_categories: SponsorCategory[];
  // creative_team: CreativeTeamMember[]; 
  actors: Actor[];
  //articles: Article[];
  related_performances: PerformancePreview[];
  performance_schedules: PerformanceSchedule[];
} 

export interface ShareInfo {
  title: string;
  description: string;
  image: string;
  image_thumb: string;
}

export interface Sponsor {
  picture: string;
  picture_thumb: string;
  link: string; // may be an empty string
} 

export interface SponsorCategory {
  id: number;
  title: string;
  sponsors: Sponsor[];
}

export interface PerformancesResponse {
  performances: PerformancePreview[];
}

export interface PerformanceCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PerformancesResponse {
  categories: PerformanceCategory[];
  performances: PerformancePreview[]; 
} 

export interface RepertoryItem {
  id: string;
  name: string;
  title: string;
  directors: string[];
  image: string;
  image_thumb: string;
  upcoming_dates: string[];
}

export interface Tag {
  title: string;
  slug: string;
}

export interface Article {
  id: string;
  title: string;
  tags: Tag[];
  image: string;
  image_thumb: string;
  published_at: string;
}

export interface PosterItem {
  id: string;
  release_date: string;
  place: string;
  name: string;
  image: string;
  image_thumb: string;
  url: string;
  code: string | null;
  intickets_code: string;
  edinoepole: boolean;
}

export interface EventPreview {
  id: string;
  release_date: string;
  place: string;
  name: string;
  time: string; 
  image: string;
  image_thumb: string;
  url: string;
  code: string | null;
  intickets_code: string | null;
  edinoepole: boolean;
}

/**
 * Events grouped by day, where the key is a date string in "YYYY-MM-DD" format.
 * Example: { "2018-01-17": [ ... ], "2018-04-17": [ ... ] }
 */ 
export type EventPreviewsMap = Record<string, EventPreview[]>;


export interface ITheatreResponse {
  video: string | null;
  image: string | null;
  repertory: RepertoryItem[];
  articles: Article[];
  poster: PosterItem[];
  events: EventPreviewsMap;
}

export interface ContactItem {
  title: string;
  description: string;
}

export interface ContactsResponse {
  contacts: ContactItem[];
} 

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Event {
  id: string;
  release_date: string;
  place: string;
  name: string;
  time: string;
  image: string;
  image_thumb: string;
  premiere: boolean;
  categories: Category[];
  url: string;
  code: string | null;
  intickets_code: string;
  edinoepole: boolean;
}

export interface EventsResponse {
  events: Event[];
}