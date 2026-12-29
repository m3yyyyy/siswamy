-- Allow community reports from /compete, /tools, and Missing Listing submissions
-- that are not tied to an existing benefit UUID.
alter table public.community_reports
  alter column benefit_id drop not null;
