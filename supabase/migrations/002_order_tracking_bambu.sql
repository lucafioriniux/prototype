-- Add live Bambu 3D printer ETA & progress tracking fields to print_orders
alter table public.print_orders
  add column if not exists print_eta_at timestamptz,
  add column if not exists bambu_remaining_minutes integer,
  add column if not exists bambu_progress integer,
  add column if not exists bambu_updated_at timestamptz;
