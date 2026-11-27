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