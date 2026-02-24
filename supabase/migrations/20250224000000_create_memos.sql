-- memos 테이블 생성 (Memo 인터페이스 매핑)
-- Supabase SQL Editor에서 실행하거나: supabase db push

CREATE TABLE IF NOT EXISTS memos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'personal',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS 비활성화 (인증 없이 사용하는 경우)
ALTER TABLE memos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to memos" ON memos
  FOR ALL
  USING (true)
  WITH CHECK (true);
