interface Performance {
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
  creative_team: CreativeTeamMember[];
  actors: Actor[];
  articles: Article[];
  related_performances: PerformancePreview[];
  performance_schedules: PerformanceSchedule[];
}