-- ===== v74: Profile se email update (email_setup.sql ke BAAD; dobara chalana safe) =====
create table if not exists staff_emails(name text primary key, email text not null);
alter table staff_emails enable row level security;

create or replace function my_email(p_token text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare w web_sessions;
begin
  select * into w from web_sessions where token = coalesce(p_token,'') and expires_at > now();
  if not found then raise exception 'not signed in'; end if;
  if w.kind = 'customer' then return (select email from customers where id::text = w.ref);
  elsif w.kind = 'dealer' then return (select email from dealers where id::text = w.ref); end if;
  return (select email from staff_emails where name = lower(w.name));
end $$;

create or replace function my_email_set(p_token text, p_email text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare w web_sessions; old text; em text := lower(trim(coalesce(p_email,'')));
begin
  if em !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' or length(em) > 120 then raise exception 'invalid email'; end if;
  old := my_email(p_token);  -- session check isi me hai
  if old is not distinct from em then return; end if;
  select * into w from web_sessions where token = p_token;
  perform _throttle('mail:'||w.kind||w.ref, 5);
  insert into login_attempts(key) values ('mail:'||w.kind||w.ref);
  if w.kind = 'customer' then update customers set email = em where id::text = w.ref;
  elsif w.kind = 'dealer' then update dealers set email = em where id::text = w.ref;
  else insert into staff_emails values (lower(w.name), em) on conflict (name) do update set email = excluded.email; end if;
  perform _mail(old, 'Aapka email badal gaya', format(E'Aapke account ka email ab %s hai. Ye aapne nahi kiya to dukaan se turant sampark karein.', em));
  perform _mail(em, 'Email update ho gaya', 'Ab aapke account ke mail isi email par aayenge.');
end $$;
grant execute on function my_email(text), my_email_set(text,text) to anon, authenticated;
