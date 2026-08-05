-- Create migrations schema

-- 1. Users Table
create table public.users (
  id uuid primary key,
  email text unique not null,
  "displayName" text,
  "photoURL" text,
  university text,
  college text,
  branch text,
  year text,
  semester integer,
  settings jsonb,
  stats jsonb,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Papers Table
create table public.papers (
  id text primary key,
  "uploadedBy" uuid references public.users(id) on delete cascade,
  "subjectId" text,
  "subjectName" text,
  university text,
  year integer,
  month text,
  "examType" text,
  "fileUrl" text,
  "filePath" text,
  "fileName" text,
  "fileType" text,
  "fileSize" integer,
  status text,
  processed boolean default false,
  "parsedContent" text,
  "questionsExtracted" integer default 0,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Questions Table
create table public.questions (
  id text primary key,
  "paperId" text references public.papers(id) on delete cascade,
  "questionNumber" text,
  text text,
  marks integer,
  section text,
  unit integer,
  topic text,
  subtopic text,
  type text,
  difficulty text,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 4. Predictions Table
create table public.predictions (
  id text primary key,
  "subjectId" text,
  "userId" uuid references public.users(id) on delete set null,
  year integer,
  "topicProbabilities" jsonb,
  "predictedQuestions" jsonb,
  summary jsonb,
  "totalPapersAnalyzed" integer,
  "generatedAt" timestamp with time zone default timezone('utc'::text, now()),
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Study Plans Table
create table public."studyPlans" (
  id text primary key,
  "userId" uuid references public.users(id) on delete cascade,
  "subjectId" text,
  "planDetails" jsonb,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 6. Practice Sessions Table
create table public."practiceSessions" (
  id text primary key,
  "userId" uuid references public.users(id) on delete cascade,
  "subjectId" text,
  "startedAt" timestamp with time zone,
  "endedAt" timestamp with time zone,
  score integer,
  "totalQuestions" integer,
  status text,
  answers jsonb,
  questions jsonb,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 7. Chat Conversations Table
create table public."chatConversations" (
  id text primary key,
  "userId" uuid references public.users(id) on delete cascade,
  title text,
  context jsonb,
  messages jsonb,
  "lastMessageAt" timestamp with time zone,
  "messageCount" integer,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 8. Collaboration Rooms Table
create table public."collaborationRooms" (
  id text primary key,
  name text,
  settings jsonb,
  members jsonb,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 9. Formulas Table
create table public.formulas (
  id text primary key,
  "subjectId" text,
  name text,
  formula text,
  description text,
  unit integer,
  topic text,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 10. User Progress Table
create table public."userProgress" (
  id text primary key,
  "userId" uuid references public.users(id) on delete cascade,
  "subjectId" text,
  progress jsonb,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()),
  "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS Bypass for simplicity in local dev, or keep tables public
alter table public.users enable row level security;
alter table public.papers enable row level security;
alter table public.questions enable row level security;
alter table public.predictions enable row level security;
alter table public."studyPlans" enable row level security;
alter table public."practiceSessions" enable row level security;
alter table public."chatConversations" enable row level security;
alter table public."collaborationRooms" enable row level security;
alter table public.formulas enable row level security;
alter table public."userProgress" enable row level security;

-- Create basic permissive policy for local development
create policy "Allow all actions for everyone" on public.users for all using (true) with check (true);
create policy "Allow all actions for everyone" on public.papers for all using (true) with check (true);
create policy "Allow all actions for everyone" on public.questions for all using (true) with check (true);
create policy "Allow all actions for everyone" on public.predictions for all using (true) with check (true);
create policy "Allow all actions for everyone" on public."studyPlans" for all using (true) with check (true);
create policy "Allow all actions for everyone" on public."practiceSessions" for all using (true) with check (true);
create policy "Allow all actions for everyone" on public."chatConversations" for all using (true) with check (true);
create policy "Allow all actions for everyone" on public."collaborationRooms" for all using (true) with check (true);
create policy "Allow all actions for everyone" on public.formulas for all using (true) with check (true);
create policy "Allow all actions for everyone" on public."userProgress" for all using (true) with check (true);

-- Create storage bucket for file uploads
insert into storage.buckets (id, name, public)
values ('examgpt', 'examgpt', true)
on conflict (id) do nothing;

