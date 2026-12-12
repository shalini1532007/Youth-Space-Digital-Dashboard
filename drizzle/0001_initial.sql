-- Youth Space Digital Dashboard - Initial PostgreSQL Migration
-- Compatible with PostgreSQL 15+, Supabase, Neon, and PGlite

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "email" text NOT NULL UNIQUE,
  "display_name" text NOT NULL,
  "password_hash" text NOT NULL,
  "role" text NOT NULL DEFAULT 'youth_leader',
  "status" text NOT NULL DEFAULT 'pending',
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now(),
  "last_login_at" timestamp
);

CREATE TABLE IF NOT EXISTS "sessions" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamp NOT NULL,
  "user_agent" text,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "invitations" (
  "id" serial PRIMARY KEY NOT NULL,
  "code" text NOT NULL UNIQUE,
  "role" text NOT NULL,
  "note" text,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "used_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "expires_at" timestamp NOT NULL,
  "used_at" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamp NOT NULL,
  "used_at" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "centre_settings" (
  "id" serial PRIMARY KEY NOT NULL,
  "centre_name" text NOT NULL,
  "organization_name" text NOT NULL,
  "welcome_headline" text NOT NULL,
  "welcome_message" text NOT NULL,
  "ownership_purpose" text NOT NULL,
  "centre_hours" text NOT NULL,
  "next_monthly_meeting" text NOT NULL,
  "privacy_notice" text NOT NULL,
  "updated_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "submissions" (
  "id" serial PRIMARY KEY NOT NULL,
  "submission_type" text NOT NULL,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "category" text NOT NULL,
  "is_anonymous" boolean NOT NULL DEFAULT true,
  "nickname" text,
  "moderation_status" text NOT NULL DEFAULT 'pending',
  "moderation_note" text,
  "moderated_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "moderated_at" timestamp,
  "tracker_stage" text NOT NULL DEFAULT 'suggested',
  "responsible_label" text NOT NULL DEFAULT 'Pending assignment',
  "latest_progress_comment" text,
  "voting_enabled" boolean NOT NULL DEFAULT false,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "idea_comments" (
  "id" serial PRIMARY KEY NOT NULL,
  "submission_id" integer NOT NULL REFERENCES "submissions"("id") ON DELETE CASCADE,
  "author_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "author_label" text NOT NULL,
  "author_role" text NOT NULL,
  "stage_at_time" text NOT NULL,
  "comment" text NOT NULL,
  "is_public" boolean NOT NULL DEFAULT true,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "votes" (
  "id" serial PRIMARY KEY NOT NULL,
  "target_type" text NOT NULL,
  "target_id" integer NOT NULL,
  "voter_hash" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "votes_target_voter_unique"
  ON "votes" ("target_type", "target_id", "voter_hash");

CREATE TABLE IF NOT EXISTS "activities" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "activity_date" text NOT NULL,
  "time_slot" text NOT NULL,
  "frequency" text NOT NULL,
  "description" text NOT NULL,
  "space_name" text NOT NULL,
  "status" text NOT NULL DEFAULT 'scheduled',
  "is_published" boolean NOT NULL DEFAULT true,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "events" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "event_date" text NOT NULL,
  "start_time" text NOT NULL,
  "end_time" text NOT NULL,
  "description" text NOT NULL,
  "category" text NOT NULL,
  "status" text NOT NULL DEFAULT 'upcoming',
  "is_published" boolean NOT NULL DEFAULT true,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "clubs" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "category" text NOT NULL,
  "schedule_summary" text NOT NULL,
  "description" text NOT NULL,
  "facilitator_role" text NOT NULL,
  "space_name" text NOT NULL,
  "status" text NOT NULL DEFAULT 'active',
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "responsibilities" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "schedule_or_frequency" text NOT NULL,
  "responsible_group" text NOT NULL,
  "status" text NOT NULL DEFAULT 'scheduled',
  "instructions" text NOT NULL,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "updated_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "space_proposals" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "space_area" text NOT NULL,
  "current_condition" text NOT NULL,
  "proposed_condition" text NOT NULL,
  "reason" text NOT NULL,
  "sketch_choice" text,
  "sketch_alt" text,
  "is_anonymous" boolean NOT NULL DEFAULT true,
  "nickname" text,
  "status" text NOT NULL DEFAULT 'submitted',
  "is_published" boolean NOT NULL DEFAULT false,
  "review_comments" text,
  "reviewed_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "reviewed_at" timestamp,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "meetings" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "meeting_date" text NOT NULL,
  "agenda" text NOT NULL,
  "discussion_points" text NOT NULL,
  "decisions" text NOT NULL,
  "follow_up_actions" text NOT NULL,
  "responsible_role" text NOT NULL,
  "action_status" text NOT NULL DEFAULT 'open',
  "next_review_date" text NOT NULL,
  "is_public_summary" boolean NOT NULL DEFAULT false,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "charter_sections" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "sort_order" integer NOT NULL DEFAULT 0,
  "updated_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "updated_by_label" text NOT NULL DEFAULT 'Youth Charter Circle',
  "is_simulated" boolean NOT NULL DEFAULT false,
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "charter_revisions" (
  "id" serial PRIMARY KEY NOT NULL,
  "section_id" integer NOT NULL REFERENCES "charter_sections"("id") ON DELETE CASCADE,
  "section_title" text NOT NULL,
  "previous_content" text NOT NULL,
  "new_content" text NOT NULL,
  "change_note" text NOT NULL,
  "edited_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "edited_by_label" text NOT NULL,
  "edited_by_role" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "announcements" (
  "id" serial PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "body" text NOT NULL,
  "category" text NOT NULL,
  "is_approved" boolean NOT NULL DEFAULT false,
  "is_pinned" boolean NOT NULL DEFAULT false,
  "published_at" timestamp,
  "expires_at" text,
  "is_simulated" boolean NOT NULL DEFAULT false,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "approved_by_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "participation_cohorts" (
  "id" serial PRIMARY KEY NOT NULL,
  "age_group" text NOT NULL UNIQUE,
  "participant_count" integer NOT NULL DEFAULT 0,
  "reporting_period" text NOT NULL,
  "notes" text,
  "is_simulated" boolean NOT NULL DEFAULT true,
  "updated_at" timestamp NOT NULL DEFAULT now()
);
